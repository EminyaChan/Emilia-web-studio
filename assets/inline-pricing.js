(() => {
 const section=document.querySelector('.inline-pricing');
 if(!section)return;
 const list=section.querySelector('[role="tablist"]');
 const rows=[...list.querySelectorAll('[role="tab"]')].map(tab=>[tab,document.getElementById(tab.getAttribute('aria-controls'))]);
 if(rows.some(([,panel])=>!panel))return;
 const select=n=>rows.forEach(([tab,panel],i)=>{
  tab.setAttribute('aria-selected',String(i===n));
  tab.tabIndex=i===n?0:-1;
  panel.hidden=i!==n;
 });
 rows.forEach(([tab],i)=>{
  tab.addEventListener('click',()=>select(i));
  tab.addEventListener('keydown',event=>{
   const keys={ArrowLeft:(i+rows.length-1)%rows.length,ArrowRight:(i+1)%rows.length,Home:0,End:rows.length-1};
   const n=keys[event.key];
   if(typeof n==='number'){event.preventDefault();select(n);rows[n][0].focus();}
  });
 });
 const setLabel=()=>list.setAttribute('aria-label',document.documentElement.lang.startsWith('zh')?'价目表分类':'Pricing categories');
 setLabel();
 new MutationObserver(setLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 select(0);
})();
