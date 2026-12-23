// ترجمة الواجهة للإنجليزي: قاموس + مراقبة النصوص. العربي هو الأصل.
(function(){
 var L=localStorage.getItem('rr_lang')||'ar';
 window.ylLang=L;
 window.setLang=function(l){try{localStorage.setItem('rr_lang',l)}catch(e){}location.reload();};
 if(L!=='en')return;
 document.write('<script src="lang-en.js?v=5421.63"><\/script>');
})();
