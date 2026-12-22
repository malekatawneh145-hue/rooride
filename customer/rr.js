// المبالغ بالدينار: خانتين بعد الفاصلة دايماً (قروش)
window.rr2=function(n){return Math.round((Number(n)||0)*100+(n<0?-1e-7:1e-7))/100};
window.rrMoney=function(n){return rr2(n).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2})};
// فتح التطبيق من رابط "نسيت كلمة السر": شاشة كلمة السر الجديدة قبل أي شاشة ثانية
window.rrRecovery=/[#&]type=recovery\b/.test(location.hash)&&/access_token=/.test(location.hash);
// رقم أردني بأي صيغة -> 07XXXXXXXX، أو null إذا غلط
window.rrPhone=function(p){var d=String(p||'').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/\D/g,'').replace(/^00/,'').replace(/^9620?/,'0');if(/^7/.test(d))d='0'+d;return /^07[789]\d{7}$/.test(d)?d:null};
// جوا الـAPK بس (تخزينه إله لحاله): منقل الأسماء القديمة للجديدة مرة وحدة، حتى ما يضيع "غير متصل" أو مشوار محفوظ
if(window.androidBridge)try{Object.keys(localStorage).forEach(function(k){if(!/^(cap_(driver|online|q|ride|exp_.*)$|km_|path_|wait_|skip_|trip$)/.test(k))return;if(localStorage.getItem('rr_'+k)==null)localStorage.setItem('rr_'+k,localStorage.getItem(k));localStorage.removeItem(k)})}catch(e){}
