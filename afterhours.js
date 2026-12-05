(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  const tracks = [
    {title:'Bare Minimum — Best Part (Slowed + Reverb)',artist:'SABI & MIA BOYKA',cover:'bare minimum { best Part (slowed + reverb)}.jfif',file:'Bazovyi Minimum (BasoBbIN MMHMMYM) Best Part -SABI, MIABOYKA slowed + reverb audio edit.mp3'},
    {title:'Bad Boy (Slowed + Reverb + Ice Wave)',artist:'Marwa Loud',cover:'bad boy (slowed + reverb + ice wave).jfif',file:'BAD BOY - MARWA LOUD (SLOWED + REVERB + ICEWAVE).mp3'},
    {title:'Mala (Slowed + Reverb)',artist:'6ix9ine ft. Anuel AA',cover:'mala (slowed + reverb).jfif',file:'6ix9ine, Anuel Aa - MALA (slowed + reverb).mp3'},
    {title:'Bare Minimum — (Complete Song)',artist:'SABI & MIA BOYKA',cover:'bare minimum ( complete song ).jfif',file:'[VIETSUB+LYRICS] Bare minimum - SABI, MIA BOYKA (Russia Song); English lyrics.mp3'},
    {title:'Ramenez la coupe à la maison',artist:'Vegedream',cover:'ramenez-la-coupe-a-la-maison.jfif',file:'VEGEDREAM - RAMENEZ LA COUPE A LA MAISON.mp3'},
    {title:'Habibi',artist:'Ricky Rich & ARAM Mafia',cover:'habibi.jfif',file:'Ricky Rich & ARAM Mafia - Habibi (Official Video).mp3'},
    {title:'Habibi (Slowed + Reverb)',artist:'Ricky Rich & ARAM Mafia',cover:'habibi (slowed + reverb).jfif',file:'Ricky Rich & ARAM Mafia - Habibi (SLOWED AND REVERB) B.M.SLOWED MUXIC.mp3'},
    {title:'Love Nwantiti (TikTok Remix Slowed)',artist:'CKay',cover:'love nwantiti (tiktok remix slowed).jfif',file:'love nwantiti (tiktok remix slowed + with lyrics).mp3'},
    {title:'Me Gusta',artist:'DTF',cover:'me gusta.jfif',file:'DTF - Me Gusta [Clip Officiel].mp3'},
    {title:'Low Life',artist:'Future ft. The Weeknd',cover:'low life.jfif',file:'Future - Low Life (Official Music Video) ft. The Weeknd.mp3'},
    {title:'Mask Off',artist:'Future',cover:'mask off.jfif',file:'Future - Mask Off (Official Music Video).mp3'},
    {title:'London View',artist:'OTP',cover:'london view.jfif',file:'TPL BM (OTP) - London View Remix ft Mini x Sava x Marin x Rambizz (Music Video) Rzon.mp3'},
    {title:'Ransom (Slowed + Reverb)',artist:'Lil Tecca',cover:'ransom (slowed + reverb).jfif',file:'Lil Tecca - Ransom (slowed+reverb).mp3'},
    {title:'Rockstar (Slowed + Reverb)',artist:'Post Malone ft. 21 Savage',cover:'rockstar (slowed + reverb).jfif',file:'Post Malone ft. 21 Savage - Rockstar - (Slowed Reverb).mp3'},
    {title:'Goosebumps (Slowed + Reverb)',artist:'Travis Scott ft. Kendrick Lamar',cover:'goosebumps (slowed + reverb).jfif',file:'travis scott & kendrick lamar - goosebumps (slowed + reverb).mp3'},
    {title:'The Box',artist:'Roddy Ricch',cover:'the box.jfif',file:'Roddy Ricch - The Box [Official Music Video].mp3'}
  ];
  const coverBase='assets/afterhours/covers/';
  const audioBase='music/';
  const list=$('ahTrackList'), audio=$('ahAudio');
  let selected=-1, audioReady=false, audioCtx=null;

  tracks.forEach((t,i)=>{
    const button=document.createElement('button'); button.type='button'; button.className='ah-track-slot';
    button.innerHTML=`<img class="ah-slot-art" src="${coverBase+t.cover}" alt=""><span><strong>${t.title}</strong><br><small>${t.artist}</small></span>`;
    button.addEventListener('click',()=>selectTrack(i)); list.append(button);
  });

  function selectTrack(i){
    selected=i; const t=tracks[i];
    $('ahEmptyStage').hidden=true; $('ahNowPanel').hidden=false;
    $('ahFeatureImage').src=coverBase+t.cover;
    $('ahNowTitle').textContent=t.title; $('ahNowArtist').textContent=t.artist;
    audio.src=audioBase+t.file; audio.load();
  }

  $('ahSettingsToggle')?.addEventListener('click',()=>{$('ahSettings').hidden=!$('ahSettings').hidden;});
  $('ahSettingsClose')?.addEventListener('click',()=>{$('ahSettings').hidden=true;});
  
  // Background Wallpaper Selector
  $('ahBackgrounds')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-bg]');
    if(!btn) return;
    const bgNum = btn.dataset.bg;
    const bgEl = $('wallpaper-bg');
    if (bgEl) bgEl.style.backgroundImage = `url('assets/afterhours/backgrounds/${bgNum}.png')`;
  });
})();
