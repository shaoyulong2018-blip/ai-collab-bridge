"""Bululu Moments editor — public, versioned request types. Private data is never bundled."""
from datetime import datetime, date
from typing import Annotated, Literal, Union
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator, field_validator

class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)

Key = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9_.-]{1,96}$")]
Text = Annotated[str, StringConstraints(min_length=1,max_length=1500)]
Clock = Annotated[str, StringConstraints(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")]
Kind = Literal["life","use","intro","result"]
Move = Literal["life","study","use","intro","result","detail","feeling","question","invite"]
Medium = Literal["text","photo","video"]
Role = Literal["scene","demo","detail","proof","poster","portrait","other"]
Ending = Literal["plain","emoji","feeling","question","invite"]
Day = Annotated[str, StringConstraints(pattern=r"^\d{4}-\d{2}-\d{2}$")]
Digest = Annotated[str, StringConstraints(pattern=r"^[0-9a-f]{64}$")]

class Slot(Model):
    write: Clock
    remind: Clock

class Settings(Model):
    timezone: str = Field(max_length=80)
    slots: list[Slot] = Field(min_length=1,max_length=4)
    weekdays: list[int] = Field(default_factory=lambda:list(range(1,8)), min_length=1,max_length=7)
    report_time: Clock | None = None
    daily_product_cap: int = Field(default=1,ge=0,le=4)
    audience_ref: Key
    channel: Literal["personal","wecom"]="personal"
    avoid: list[Text]=Field(default_factory=list,max_length=40)
    preferences: str=Field(default="",max_length=600)

    @model_validator(mode="after")
    def valid(self):
        try:
            ZoneInfo(self.timezone)
        except (ZoneInfoNotFoundError,ValueError):
            raise ValueError("timezone")
        if any(d not in range(1,8) for d in self.weekdays):
            raise ValueError("weekdays")
        last = ""
        for s in self.slots:
            if not last < s.write <= s.remind:
                raise ValueError("overlap")
            last = s.remind
        return self

class Sample(Model):
    source: Literal["author"]="author"
    post_id: Key
    local_at: str | None=Field(default=None,pattern=r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$")
    text: Text
    primary: Kind
    moves: list[Move] = Field(min_length=1,max_length=10)
    cue: Key
    medium: Medium
    roles: list[Role]=Field(default_factory=list,max_length=9)
    ending: Ending
    direct_invite: bool=False
    @field_validator("local_at")
    @classmethod
    def valid_time(cls,v):
        if v is not None:
            datetime.fromisoformat(v)
        return v

class Asset(Model):
    ref: Key
    sha256: Digest
    role: Role

class Event(Model):
    source: Literal["author","brand_official"]="author"
    event_id: Key
    on: Union[Day, Literal["evergreen"]]
    primary: Kind
    cue: Key
    facts: dict[Key,Text] = Field(min_length=1,max_length=12)
    medium: Medium="text"
    assets: list[Asset]=Field(default_factory=list,max_length=9)
    cleared: bool=False
    redacted: bool=False
    rights_ok: bool=False
    result_verified: bool=False
    use_confirmed: bool=False
    allow_invite: bool=False
    @model_validator(mode="after")
    def valid(self):
        if self.source=="brand_official" and self.primary!="intro":
            raise ValueError("brand_intro_only")
        if self.on!="evergreen":
            date.fromisoformat(self.on)
        if (self.medium=="text") != (len(self.assets)==0):
            raise ValueError("invalid media")
        if len(set(x.ref for x in self.assets))!=len(self.assets):
            raise ValueError("duplicate media")
        return self

class Writing(Model):
    text: Text
    fact_ids: list[Key] = Field(min_length=1, max_length=12)
    moves: list[Move] = Field(min_length=1,max_length=10)
    ending: Ending
    direct_invite: bool=False
    brief: str=Field(default="",max_length=1200)

class Install(Model):
    action: Literal["install"]

class Bound(Model):
    installation_id: Key

class Controls(Bound):
    action: Literal["enable","disable","revoke","uninstall","profile","due","view","daily"]

class Configure(Bound):
    action: Literal["configure"]
    settings: Settings
    consent_ref: Key

class Learn(Bound):
    action: Literal["learn"]
    samples: list[Sample] = Field(max_length=180)
    complete_days: list[Day] = Field(default_factory=list,max_length=90)
    @field_validator("complete_days")
    @classmethod
    def valid_days(cls,v):
        for x in v:
            date.fromisoformat(x)
        return v

class Plan(Bound):
    action: Literal["plan"]
    candidates: list[Event] = Field(max_length=30)

class Versioned(Bound):
    job_id: Key
    revision: int = Field(ge=1)

class Copy(Versioned):
    action: Literal["copy"]
    writing: Writing
    checked: bool

class Hold(Versioned):
    action: Literal["hold"]
    reason: Literal["fact_check","missing_assets","rights","provider_unavailable"]

class Cut(Versioned):
    action: Literal["cut"]
    asset: Asset
    fact_ids: list[Key]
    matched: bool
    redacted: bool
    rights_ok: bool

class Review(Versioned):
    action: Literal["review"]
    decision: Literal["adopt","rewrite","skip"]
    note: str=Field(default="",max_length=300)

class Record(Versioned):
    action: Literal["record"]
    matches_approved: Literal[True]
    local_at: str=Field(pattern=r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$")

Request = Annotated[Union[Install,Controls,Configure,Learn,Plan,Copy,Hold,Cut,Review,Record],
                    Field(discriminator="action")]

class Invocation(Model):
    version: Literal["1.0.0"]
    request_id: Key
    operation: Request
