// كان سكربت مدمج بـ about.html (انفصل لحتى نشيل unsafe-inline من الـ CSP)
if(window.top!==window.self){try{window.top.location=window.self.location}catch(e){document.documentElement.style.display="none"}}
document.addEventListener('backbutton', function () { history.back(); }); // احتياط: إذا ضل مستمع الرجوع من صفحة التطبيق
