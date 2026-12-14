from PIL import Image, ImageDraw, ImageFont
import os

D = "/home/hatch/workspace/character-models"
rows = [
    [("male-child", "男·小朋友"), ("male-teen", "男·少年"), ("male-youth", "男·青年"), ("male-middle", "男·中年"), ("male-elder", "男·长辈")],
    [("female-child", "女·小朋友"), ("female-teen", "女·少年"), ("female-youth", "女·青年"), ("female-middle", "女·中年"), ("female-elder", "女·长辈")],
]
CELL_W, CELL_H, LABEL_H = 360, 440, 56
sheet = Image.new("RGB", (CELL_W * 5, (CELL_H + LABEL_H) * 2), (250, 246, 238))
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 30)
for r, row in enumerate(rows):
    for c, (name, label) in enumerate(row):
        img = Image.open(os.path.join(D, name + ".png")).convert("RGB")
        img.thumbnail((CELL_W - 16, CELL_H - 16))
        x = c * CELL_W + (CELL_W - img.width) // 2
        y = r * (CELL_H + LABEL_H) + (CELL_H - img.height) // 2
        sheet.paste(img, (x, y))
        bbox = draw.textbbox((0, 0), label, font=font)
        tw = bbox[2] - bbox[0]
        draw.text((c * CELL_W + (CELL_W - tw) // 2, r * (CELL_H + LABEL_H) + CELL_H + 10), label, fill=(90, 60, 40), font=font)
sheet.save(os.path.join(D, "contact-sheet.png"))
print("saved", sheet.size)
for name, _ in [x for row in rows for x in row]:
    im = Image.open(os.path.join(D, name + ".png"))
    print(name, im.size, im.mode)
