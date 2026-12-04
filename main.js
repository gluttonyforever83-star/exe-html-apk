const{app,BrowserWindow,Menu}=require('electron'),path=require('path'),fs=require('fs');
function mk(){const ip=path.join(__dirname,'build','icon.png');const o={width:1100,height:760,autoHideMenuBar:true};if(fs.existsSync(ip))o.icon=ip;const w=new BrowserWindow(o);Menu.setApplicationMenu(null);w.loadFile(path.join(__dirname,'app','index.html'))}
app.whenReady().then(mk);app.on('window-all-closed',()=>app.quit());
