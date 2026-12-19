/* Registrasi service worker + tombol pasang aplikasi */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let ip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;window.dispatchEvent(new Event('can-install'))});
window.installApp=async()=>{if(!ip)return false;ip.prompt();await ip.userChoice;ip=null;return true};
window.canInstall=()=>!!ip;
