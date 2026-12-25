(function(global){
  function createGamesModule(ctx){
    function ensureRecords(s){
      s.records=Object.assign({catch:0,dodge:0,bubbles:0},s.records||{});
      return s.records;
    }

    function openMenu(){
      ctx.close();
      var p=ctx.$("panel");
      p.style.display="block";
      var s=ctx.getState();
      var rec=ensureRecords(s);
      p.innerHTML='<b>Мини-игры</b><div style="font-size:12px;margin:4px 0">Рекорды: 🍓 '+(rec.catch||0)+' · 🥕 '+(rec.dodge||0)+' · 🫧 '+(rec.bubbles||0)+'</div><div class="grid"></div>';
      ctx.buttons(p.querySelector(".grid"),[
        ["🍓 Лови клубнику<br><small>Рекорд: "+(rec.catch||0)+"</small>",function(){run("catch")}],
        ["🥕 Уворот от морковок<br><small>Рекорд: "+(rec.dodge||0)+"</small>",function(){run("dodge")}],
        ["🫧 Лопни пузырьки<br><small>Рекорд: "+(rec.bubbles||0)+"</small>",function(){run("bubbles")}]
      ]);
      var b=document.createElement("button");
      b.textContent="Закрыть";
      b.onclick=function(){ctx.close();ctx.draw();ctx.nav()};
      p.appendChild(b);
    }

    function titleFor(kind){
      if(kind=="catch")return "🍓 Лови клубнику";
      if(kind=="dodge")return "🥕 Уворот от морковок";
      return "🫧 Лопни пузырьки";
    }

    function run(kind){
      ctx.close();
      var s=ctx.getState();
      var rec=ensureRecords(s);
      var p=ctx.$("panel");
      p.style.display="block";
      var best=rec[kind]||0;
      p.innerHTML='<b>'+titleFor(kind)+'</b> · Рекорд: <span id="gb">'+best+'</span> · Счёт: <span id="gs">0</span><div id="game"></div>';
      var g=ctx.$("game"),score=0,alive=true;

      if(kind=="bubbles"){
        var spB=setInterval(function(){
          if(!alive)return;
          var bub=document.createElement("i");
          var isCoin=Math.random()<0.18;
          bub.textContent=isCoin?"🪙":"🫧";
          bub.style.fontSize=isCoin?"30px":"38px";
          bub.style.cursor="pointer";
          var x=34+Math.random()*Math.max(56,g.clientWidth-68);
          var y=g.clientHeight+10;
          bub.style.left=x+"px";bub.style.top=y+"px";
          bub.addEventListener("pointerdown",function(e){
            e.stopPropagation();
            if(!alive)return;
            score+=isCoin?3:1;
            ctx.sfx(isCoin?"coin":"bubble");
            var gs=ctx.$("gs");if(gs)gs.textContent=score;
            bub.remove();
          });
          g.appendChild(bub);

          var rise=setInterval(function(){
            if(!alive){clearInterval(rise);return}
            y-=3.1;
            bub.style.top=y+"px";
            if(y<-30){clearInterval(rise);bub.remove()}
          },20);
          ctx.addTimer(rise);
        },520);
        ctx.addTimer(spB);
      }else{
        var px=170;
        var player=document.createElement("i");
        player.textContent="🐰";player.style.left=px+"px";player.style.top="252px";
        g.appendChild(player);

        function movePlayer(e){
          var r=g.getBoundingClientRect();
          px=Math.max(24,Math.min(r.width-24,e.clientX-r.left));
          player.style.left=px+"px";
        }
        g.addEventListener("pointermove",movePlayer);
        g.addEventListener("pointerdown",movePlayer);

        var sp=setInterval(function(){
          if(!alive)return;
          var it=document.createElement("i");
          var isCoin=Math.random()<(kind=="catch"?0.2:0.25);
          it.textContent=kind=="catch"?(isCoin?"🪙":"🍓"):(isCoin?"🪙":"🥕");
          var x=24+Math.random()*Math.max(48,g.clientWidth-48),y=-20;
          it.style.left=x+"px";it.style.top=y+"px";g.appendChild(it);

          var fall=setInterval(function(){
            if(!alive){clearInterval(fall);return}
            y+=4.2;
            it.style.top=y+"px";
            if(Math.abs(x-px)<34&&Math.abs(y-252)<34){
              clearInterval(fall);it.remove();
              if(kind=="catch"){
                score+=isCoin?3:1;
                ctx.sfx(isCoin?"coin":"pop");
                var gs=ctx.$("gs");if(gs)gs.textContent=score;
              }else{
                alive=false;
                finish(kind,score);
              }
            }else if(y>310){
              clearInterval(fall);it.remove();
              if(kind=="dodge"){
                score++;
                var gs=ctx.$("gs");if(gs)gs.textContent=score;
              }
            }
          },20);
          ctx.addTimer(fall);
        },650);
        ctx.addTimer(sp);
      }

      var endT=setTimeout(function(){if(alive){alive=false;finish(kind,score)}},18000);
      ctx.addTimer(endT);

      var b=document.createElement("button");
      b.textContent="Завершить";
      b.onclick=function(){alive=false;finish(kind,score)};
      p.appendChild(b);
    }

    function finish(kind,score){
      ctx.close();
      var s=ctx.getState();
      var rec=ensureRecords(s);
      var prev=rec[kind]||0,isNew=score>prev;
      if(isNew)rec[kind]=score;
      var reward=Math.max(2,Math.floor(score/2)+(isNew?8:0));
      s.coins+=reward;
      s.joy=ctx.cl(s.joy+8);
      if(kind=="bubbles")s.clean=ctx.cl(s.clean+4);
      var bonusMsg="";
      var badgeKey="r_"+kind+"_15";
      if(score>=15&&!s.rewards[badgeKey]){
        s.rewards[badgeKey]=1;
        s.coins+=10;
        bonusMsg=" + 🪙10 за достижение!";
      }
      ctx.sfx(isNew?"record":"done");
      ctx.save();
      ctx.panel(
        (isNew?"🏆 Новый рекорд: "+score+"!":"Результат: "+score)+" (+"+reward+"🪙"+bonusMsg+")",
        [["Играть снова",function(){run(kind)}],["В комнату",function(){ctx.close();ctx.draw();ctx.nav()}]]
      );
    }

    return {openMenu:openMenu,run:run,finish:finish};
  }
  global.BunnyGames={create:createGamesModule};
})(window);
