(function(){
  var pending, loaded=false, replay=false;
  function load(){
    if(window.ShengliEmployee)return Promise.resolve(window.ShengliEmployee);
    if(pending)return pending;
    pending=new Promise(function(resolve,reject){
      var s=document.createElement('script'), start=Date.now();
      function fail(){clearInterval(t);reject(Error('employee unavailable'))}
      var t=setInterval(function(){
        if(window.ShengliEmployee){clearInterval(t);resolve(window.ShengliEmployee)}
        else if(Date.now()-start>12000)fail();
      },40);
      if(!loaded){
        s.src='employee/employee.js';
        s.onerror=function(){loaded=false;fail()};
        loaded=true;
        document.head.appendChild(s);
      }
    }).catch(function(){pending=null;return null});
    return pending;
  }
  window.slLoadEmployee=load;
  function gate(e){
    var el=e.target;
    if(replay||window.ShengliEmployee||!el.closest)return;
    if(!el.closest('#byFab,#byPanel,#byInput,#bySend,.by-chips'))return;
    var enter=e.type==='keydown'&&e.key==='Enter'&&el.id==='byInput';
    var btn=e.type==='click'&&el.closest('#bySend,.by-chips button');
    if(!enter&&!btn){load();return}
    var input=document.getElementById('byInput'), value=input&&input.value;
    e.preventDefault();e.stopImmediatePropagation();
    load().then(function(){
      if(!el.isConnected)return;
      var draft=input&&input.value;
      replay=true;
      try{
        if(input)input.value=value;
        if(enter)el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}));
        else btn.click();
      }finally{if(input&&draft!==value)input.value=draft;replay=false}
    });
  }
  ['focusin','pointerdown','click','keydown'].forEach(function(k){document.addEventListener(k,gate,true)});
  if(/[?&]empdemo=1(?:&|$)/.test(location.search))load();
})();
