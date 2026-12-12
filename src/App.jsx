import React,{useEffect,useState}from"react";
import{LiveKitRoom,RoomAudioRenderer,ParticipantTile,useTracks,ControlBar}from"@livekit/components-react";
import{Track}from"livekit-client";
import"@livekit/components-styles";
import{AudioLines,Plus,Globe,Lock,Users,Mic,Video,MonitorUp,MessageCircle,Headphones}from"lucide-react";
const API=import.meta.env.VITE_API_URL||"http://localhost:8787",LK=import.meta.env.VITE_LIVEKIT_URL||"";
const NGROK_HEADERS={"ngrok-skip-browser-warning":"true"};

function FocusView(){
  const [focused,setFocused]=useState(null);
  const tracks=useTracks([Track.Source.Camera,Track.Source.ScreenShare],{onlySubscribed:false});
  const cams=tracks.filter(t=>t.source===Track.Source.Camera);
  const focusTrack=cams.find(t=>t.participant.identity===focused) || cams.find(t=>!t.participant.isLocal) || cams[0];
  const others=cams.filter(t=>t!==focusTrack);
  return <div style={{display:'flex',flexDirection:'column',gap:12,height:'100%',padding:12,boxSizing:'border-box'}}>
    <div style={{flex:1,minHeight:0,borderRadius:16,overflow:'hidden',background:'#000'}} onClick={()=>setFocused(null)}>
      {focusTrack ? <ParticipantTile trackRef={focusTrack} style={{height:'100%'}} /> : <div style={{color:'#fff',padding:20}}>Menunggu kamera...</div>}
    </div>
    <div style={{display:'flex',gap:12,height:140,overflowX:'auto'}}>
      {others.map(t=><div key={t.participant.identity} style={{width:220,flexShrink:0,cursor:'pointer',borderRadius:12,overflow:'hidden',border: focused===t.participant.identity?'3px solid #ff4d6d':'2px solid #333'}} onClick={()=>setFocused(t.participant.identity)}>
        <ParticipantTile trackRef={t} />
      </div>)}
      {focusTrack && cams.length>1 && <div style={{width:220,flexShrink:0,cursor:'pointer',borderRadius:12,overflow:'hidden',border:'2px solid #333',position:'relative'}} onClick={()=>setFocused(focusTrack.participant.identity)}>
        <div style={{position:'absolute',zIndex:10,background:'rgba(0,0,0,0.6)',color:'#fff',fontSize:12,padding:'4px 8px',borderRadius:8,left:8,top:8}}>Klik untuk kecilin</div>
        <ParticipantTile trackRef={focusTrack} />
      </div>}
    </div>
  </div>
}

export default function App(){const[name,setName]=useState(localStorage.getItem("lt-name")||"");const[rooms,setRooms]=useState([]),[room,setRoom]=useState(null),[token,setToken]=useState(""),[title,setTitle]=useState(""),[secret,setSecret]=useState(""),[privateRoom,setPrivateRoom]=useState(false),[err,setErr]=useState("");
async function refresh(){try{let r=await fetch(API+"/api/rooms",{headers:NGROK_HEADERS});if(r.ok)setRooms(await r.json())}catch{setErr("API belum aktif atau URL server belum diatur.")}}
useEffect(()=>{refresh();let t=setInterval(refresh,10000);return()=>clearInterval(t)},[]);
async function join(id,pw=""){try{setErr("");if(!name.trim())throw Error("Isi nama tampilan terlebih dahulu.");let r=await fetch(API+"/api/token",{method:"POST",headers:{"Content-Type":"application/json",...NGROK_HEADERS},body:JSON.stringify({roomId:id,identity:name,passcode:pw})});let d=await r.json();if(!r.ok)throw Error(d.error||"Gagal masuk room.");localStorage.setItem("lt-name",name);setRoom(d.room);setToken(d.token)}catch(e){setErr(e.message)}}
async function create(e){e.preventDefault();try{let r=await fetch(API+"/api/rooms",{method:"POST",headers:{"Content-Type":"application/json",...NGROK_HEADERS},body:JSON.stringify({name:title,host:name,isPrivate:privateRoom,passcode:secret})});let d=await r.json();if(!r.ok)throw Error(d.error);await join(d.id,secret);setTitle("");}catch(e){setErr(e.message)}}
if(room&&token&&LK)return <div className="call"><header><b>{room.name}</b><button onClick={()=>{setRoom(null);setToken("");refresh()}}>Keluar room</button></header><LiveKitRoom token={token} serverUrl={LK} connect audio video onDisconnected={()=>{setRoom(null);setToken("")}}><RoomAudioRenderer/><FocusView/><ControlBar/></LiveKitRoom></div>;
return <div className="shell"><aside><div className="logo"><AudioLines/></div><h2>LumiTalk</h2><p>YOUR COMMUNITY SPACE</p><label>Nama tampilan</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nama kamu"/><div className="muted">ROOM PUBLIK</div>{rooms.filter(x=>!x.isPrivate).map(x=><button className="roomlink" key={x.id} onClick={()=>join(x.id)}># {x.name}</button>)}</aside><main><div className="top"><small>VOICE · VIDEO · COMMUNITY</small><h1>Temukan ruang obrolan<span>.</span></h1><p>Hang out, ngobrol, dan berbagi layar bersama teman.</p></div>{err&&<div className="error">{err}</div>}<section className="hero"><div><small>YOUR SPACE, YOUR PEOPLE</small><h2>Teman dekat,<br/><em>obrolan tanpa batas.</em></h2><p>Room publik untuk semua, atau ruang privat khusus circle kamu.</p><b>HINGGA 50 PESERTA / ROOM*</b></div><div className="orb"><AudioLines size={70}/></div></section><div className="grid"><section className="panel"><h3><Plus/> Buat room</h3><form onSubmit={create}><label>Nama room</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nongkrong malam" required/><label className="check"><input type="checkbox" checked={privateRoom} onChange={e=>setPrivateRoom(e.target.checked)}/> <Lock size={15}/> Privat dengan kode</label>{privateRoom&&<input value={secret} onChange={e=>setSecret(e.target.value)} placeholder="Kode minimal 4 karakter" minLength="4"/>}<button className="primary">Buat ruang</button></form></section><section className="panel"><h3><Globe/> Room publik</h3>{rooms.filter(x=>!x.isPrivate).map(x=><div className="room" key={x.id}><Headphones/><div><b>{x.name}</b><small>Host: {x.host}</small></div><button onClick={()=>join(x.id)}>Join</button></div>)}{!rooms.filter(x=>!x.isPrivate).length&&<p className="muted">Belum ada room publik.</p>}</section></div><div className="features"><span><Mic/> Voice Chat</span><span><Video/> Facecam</span><span><MessageCircle/> Text Chat*</span><span><MonitorUp/> Screen Share</span></div><footer>*Chat teks terintegrasi dan penyimpanan room persisten perlu tahap pengembangan berikutnya. Kapasitas nyata tergantung konfigurasi dan paket server media.</footer></main></div>}