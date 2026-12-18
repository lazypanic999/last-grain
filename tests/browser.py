"""Çalışan yerel sunucuya karşı geçici Chrome profilinde uçtan uca kontroller."""
from playwright.sync_api import sync_playwright


def run(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto('http://127.0.0.1:8765')
    page.wait_for_function('!!window.__omGame')

    def key(button, expected):
        page.keyboard.press(button)
        page.wait_for_function("state => __game.game.state === state", arg=expected, timeout=5000)

    def difficulty(button, expected):
        page.keyboard.press(button)
        page.wait_for_function('id => __omGame.getState().difficulty === id', arg=expected)

    assert page.evaluate('__omGame.getState().difficulty') == 'easy'
    damage = []
    for setting in ['easy', 'normal', 'hard']:
        if setting != 'easy':
            difficulty('ArrowRight', setting)
        damage.append(page.evaluate('''() => {
          const {game:g,player:a,enemy:e,TUNE}=__game;
          const gore=TUNE.gore;
          TUNE.gore=0;
          g.newMatch();g.state='fight';a.reset(330,1);e.reset(356,-1);
          e.startAtk(e.moves.light[0]);
          const wind=e.atk.wind;
          for(let i=0;i<40 && !e.hitDone;i++) e.update({},a);
          TUNE.gore=gore;
          g.state='title';g.frozen=0;
          return [100-a.hp,wind,__omGame.getState().linkEndMs];
        }'''))
    easy, normal, hard = damage
    assert 0 < easy[0] < normal[0] < hard[0] and easy[1] > normal[1] > hard[1], damage
    assert abs(easy[0]*2-hard[0]) < .001 and abs(normal[0]-hard[0]*.75) < .001
    assert [d[2] for d in damage] == [300,250,200]
    print('Hasar, hazırlık karesi ve kombo süresi',damage)
    page.reload()
    page.wait_for_function('!!window.__omGame')
    assert page.evaluate('__omGame.getState().difficulty') == 'hard'
    difficulty('d', 'easy')
    key('Enter', 'select')
    levels = page.evaluate('Object.keys(__game.LEVELS)')
    assert len(levels) == 10
    for index, level in enumerate(levels):
        page.keyboard.press(str((index + 1) % 10))
        page.wait_for_function('name => __game.LV.id === name', arg=level)
        checks = page.evaluate('__omGame.runSelfTests()')
        bad = {name: test for name, test in checks.items() if not test['pass']}
        assert not bad, (level, bad)
        print(level, len(checks))

    # Gerçek temas, erken tuş, blok, ıska ve geçişler. Test süresince kopma rastlantısını kapat.
    page.evaluate('''() => {
      const {game:g,player:a,enemy:e,FIGHTERS,pressed,TUNE,useLevel}=__game;
      const step = key => { if (key) pressed[key]=true; g.step(); if (key) delete pressed[key]; };
      const tick = n => { for(let i=0;i<n;i++) step(); };
      useLevel('rome'); g.mode='practice'; TUNE.gore=0;
      const start = (spec,gap) => {
        a.configure(spec); g.newMatch(); g.state='fight'; a.x=361-gap; tick(14);
      };
      for(const spec of Object.values(FIGHTERS)){
        let linked=false;
        for(const gap of [26,32,44,50]){
          start(spec,gap);
          step('KeyJ');
          for(let i=0;i<24 && !a.contact;i++) step();
          if(a.contact===null) continue;
          tick(6); step('KeyK'); tick(25);
          if(e.state==='down' && a.precise===1){ linked=true; break; }
        }
        if(!linked) throw Error(spec.name+' J K');
      }
      start(FIGHTERS.murmillo,28); step('KeyJ'); step('KeyJ'); tick(12);
      if(!a.broken || !a.penalty || a.perfect) throw Error('Erken girdi');
      start(FIGHTERS.murmillo,140); step('KeyJ'); tick(16);
      if(!a.miss || a.st>79 || !a.penalty) throw Error('Iska');
      start(FIGHTERS.murmillo,28); e.set('block'); e.t=12;
      a.startAtk(a.moves.light[0]);
      for(let i=0;i<20 && !a.hitDone;i++){g.tick++;a.update({},e);}
      if(!a.broken || a.contact!==null || !e.riposte) throw Error('Blok');
      g.mode='quick';
      for(const id of Object.keys(__game.LEVELS).slice(4)){
        useLevel(id);
        for(const k of __game.LV.def.fin){
          g.newMatch(); g.state='fight'; g.wins[0]=1; g.forceFin=k;
          g.ko(a,e,e.joints().head);
          if(g.fin.type!==k) throw Error(k);
          for(let i=0;i<700 && g.state!=='end';i++) step();
          if(g.state!=='end') throw Error(k);
        }
      }
      g.forceFin=null;
      useLevel('tilt'); g.newMatch(); g.timer=150; tick(84);
      pressed.Digit3=true; step('KeyJ'); delete pressed.Digit3; tick(55);
      if(e.rot<1) throw Error('Atlı düşüş');
      tick(46);
      if(g.state!=='fight'||a.weapon!=='arming'||e.hp>=100) throw Error('Yaya geçiş');
    }''')
    key('Escape', 'fight')
    page.wait_for_function('__game.game.paused')
    key('q','title')
    key('y','class')
    key('Enter','intro')
    page.keyboard.press('Escape')
    page.wait_for_function('__game.game.paused')
    before = page.evaluate("localStorage.getItem('arena.yol.v1')")
    difficulty('a', 'hard')
    difficulty('ArrowRight', 'easy')
    assert before and page.evaluate("localStorage.getItem('arena.yol.v1')") == before
    page.keyboard.press('Escape')
    page.wait_for_function('!__game.game.paused')
    # Son darbeleri doğrudan uygula. Kayıt ve finişerler oyunun kendi akışından geçer.
    page.evaluate('''() => {
      const {game:g,player:a,enemy:e,ai,pressed,ROAD_ORDER}=__game;
      if(ROAD_ORDER.join()!=='alley,rome,hellas,egypt,north,japan,steppe,ottoman,teuton,tilt') throw Error('Sıra');
      for(let i=0;i<41;i++){
        const m=g.match;
        g.state='fight'; e.hp=49; ai.input(e,a);
        if(m.boss && ai.phase!==2) throw Error('İkinci faz');
        if(i===40 && (!m.final || m.id!=='tilt')) throw Error('Final');
        g.forceFin=m.id==='north'?'bonfire':null;
        g.ko(a,e,e.joints().head);
        for(let j=0;j<1200 && g.state!=='end';j++) g.step();
        if(g.state!=='end'||m.step!==i) throw Error('Düello '+i);
        pressed.Enter=true;g.step();delete pressed.Enter;
      }
      if(g.state!=='complete'||g.unlocked.length!==10) throw Error('Teknikler');
    }''')
    page.reload()
    page.wait_for_function('!!window.__game')
    key('y','class')
    key('Enter','complete')
    assert not errors, errors
    print('20 sınıf, 18 bitiriş, 41 düello geçişi ve kayıt başarılı.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        run(browser.new_page())
        browser.close()
