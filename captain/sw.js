// شبكة أولاً، ولو النت مقطوع منرجع آخر نسخة محفوظة من ملفات التطبيق
// كل تطبيق بيمسح كاشاته هو بس (التطبيقين على نفس الدومين)
var C='rrcap-v47';
var AH=/^admin\./.test(location.hostname);
self.addEventListener('install',function(){self.skipWaiting()});
// الاسم القديم cap-v3 مشترك مع تطبيق ثاني على نفس الدومين: منمسح ملفاتنا إحنا بس منه
self.addEventListener('activate',function(e){e.waitUntil(caches.has('cap-v3').then(function(h){return h&&caches.open('cap-v3').then(function(c){return c.keys().then(function(k){return Promise.all(k.filter(function(r){return r.url.indexOf(self.registration.scope)===0}).map(function(r){return c.delete(r)}))})})}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C&&x.indexOf('rrcap-v47')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function save(r,res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res}
function cacheFirst(r){return caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){return save(r,res)})})}
function netFirst(r){
  return new Promise(function(done){
    var fin=false;function give(x){if(!fin&&x){fin=true;done(x)}}
    fetch(r).then(function(res){give(save(r,res))}).catch(function(){
      caches.match(r).then(function(h){if(h)return give(h);caches.match(r,{ignoreSearch:true}).then(function(h2){if(h2)give(h2);else if(!fin){fin=true;done(Response.error())}})});
    });
    setTimeout(function(){caches.match(r).then(function(h){if(h)return give(h);caches.match(r,{ignoreSearch:true}).then(give)})},3500);
  });
}
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin)return;
  if(/[?&]u=/.test(u.search)){e.respondWith(fetch(r));return}
  if(u.pathname.indexOf('/vendor/')>-1||/[?&]v=/.test(u.search)){e.respondWith(cacheFirst(r));return}
  e.respondWith(netFirst(r));
});
// إشعار خارجي من السيرفر (tools/push). إذا التطبيق مفتوح قدامه، أحداث الرحلة بينبّه عنها التطبيق نفسه
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.clients.matchAll({type:'window'}).then(function(l){
    if(d.live&&l.some(function(c){return c.visibilityState==='visible'&&c.url.indexOf('/admin.html')<0}))return;
    var tag=d.tag||'yl',sos=tag.indexOf('sos')===0;
    var opt={body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:tag,renotify:true,dir:'rtl',lang:'ar',vibrate:sos?[400,150,400,150,400]:[400,150,400],data:{url:sos?(AH?'./':'admin.html'):d.url}};
    if(d.requireInteraction||sos)opt.requireInteraction=true;
    return self.registration.showNotification(d.title||'RooRide',opt);
  }));
});
// الضغط على الإشعار بيفتح التطبيق
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var u=(e.notification.data&&e.notification.data.url)||'./';
  if(new URL(u,self.registration.scope).origin!==location.origin)u='./';
  var adm=u==='admin.html'||u.indexOf('admin')>=0;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    l=l.filter(function(c){return c.url.indexOf(self.registration.scope)===0&&c.url.slice(self.registration.scope.length).indexOf('staging/')!==0&&(adm?c.url.indexOf('/admin.html')>=0:c.url.indexOf('/admin.html')<0)});
    if(l.length){l[0].postMessage({push:u});return l[0].focus()}
    return self.clients.openWindow(new URL(u,self.registration.scope).href);
  }));
});
