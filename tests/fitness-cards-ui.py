"""End-to-end fitness check. Requires Python Playwright and Chromium.
Optional CHROMIUM_BIN, QA_ARTIFACT_DIR (mobile/desktop screenshot directory).
Uses a disposable profile, a local file, and no external application data."""
import os, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
read_state = "()=>JSON.parse(localStorage.getItem('tatami.personal.1')||'{}')"
def run(page):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto((ROOT/'index.html').as_uri())
    page.set_default_timeout(3500)
    def action(code):
        return page.locator('button[onclick="'+code+'"]').first
    def hit(code):
        action(code).click()
    def nav(n):
        hit('athlete.go('+str(n)+')')
    def close():
        page.keyboard.press('Escape')
        page.wait_for_function("!modal.open")
    def plan():
        assert page.locator('.fitness-plan-page .course-exercise').count()>0
        t=page.locator('.fitness-plan-page .course-exercise').first
        rec=t.locator('strong').inner_text()
        dose=t.locator('small').last.inner_text()
        t.click()
        assert page.locator('.course-exercise-page .course-header h2').inner_text()==rec
        assert dose in page.locator('.course-exercise-page').inner_text()
        assert page.get_by_role('heading',name='Задіяні м’язи').is_visible()
        hit('athlete.backToPlan()')
        assert page.locator('.fitness-plan-page .course-exercise').first.locator('strong').inner_text()==rec
    def shot(name):
        dest=os.environ.get('QA_ARTIFACT_DIR')
        if dest:
            pathlib.Path(dest).mkdir(exist_ok=True,parents=True)
            page.screenshot(path=str(pathlib.Path(dest)/(name+'.png')),animations='disabled')
    hit('roleMenu()'); hit('switchRole(true)'); nav(4); hit("athlete.switchMode('fitness')")
    nav(0);page.locator('.ptHero button').click();plan();close()
    nav(2)
    for group in range(8):
        page.locator('.ovFilters button').nth(group).click()
        assert page.locator('.ovWorkout').count()>0,group
        page.locator('.ovWorkout').first.click();plan();close()
    page.locator('.ovCard').first.click();plan();close()
    # All ten unlocked course variants: verify last day is actionable as well.
    for g in [0,1]:
        for v in range(5):
            action('athlete.course(%s,%s)'%(g,v)).evaluate('(b)=>b.click()')
            assert page.locator('details.course-week').count()==8
            days=page.locator('button[onclick^="athlete.courseDay("]')
            assert days.count()>=24 and not days.last.is_disabled()
            days.last.evaluate('(b)=>b.click()')
            page.locator('.course-day-page .course-exercise').first.click()
            assert page.locator('.course-exercise-page').count()==1
            assert 'Навантаження на цей день' in page.locator('.course-exercise-page').inner_text()
            page.locator('.course-header .course-back').click();assert page.locator('.course-day-page').count()==1
            close()
    # Equipment -> every available movement can render its record.
    page.locator('.ovGear button').first.click()
    hit("athlete.toggle('free')")
    hits=page.locator('#ptResults button').evaluate_all('(buttons)=>buttons.map(b=>b.getAttribute("onclick"))')
    results=page.evaluate("""acts=>acts.map(code=>{
      const n=+code.match(/[(](\\d+)[)]/)[1]; athlete.card(n);const d=modal.querySelector('.course-exercise-page');
      if(!d)throw Error('missing record '+n);
      return {t:d.querySelector('.course-header h2').innerText,video:d.querySelectorAll('video, .exercise-loop-player').length,muscles:!!d.querySelector('.course-muscles')};
    })""",hits)
    assert len(results)>230 and all(v['muscles'] for v in results)
    print('Catalogue cards:',len(results),'with demonstrator:',[v['t'] for v in results if v['video']],flush=True)
    close()
    page.locator('input[type=search]').fill('Отжимания от пола')
    page.locator('#ptResults button').first.click()
    assert page.locator('.course-tech-art video').count()==1
    shot('02-detail')
    page.get_by_text('☆ До обраних',exact=True).click()
    assert page.locator('.course-exercise-page').count()==1 and page.get_by_text('★ В обраних',exact=True).is_visible()
    close()
    nav(1)
    page.locator('button[onclick^="athlete.preview("]').first.click();plan();close() # weekly schedule
    ready=page.locator('h3:text-is("Готові програми") + div button').evaluate_all('bs=>bs.map(b=>b.getAttribute("onclick"))')
    assert len(ready)>15
    delivered=0
    for code in ready:
        # The schedule may contain the same action; pick the actual ready tile.
        page.locator('h3:text-is("Готові програми") + div button[onclick="'+code+'"]').click()
        if page.locator('.fitness-plan-card').count(): plan();delivered+=1
        else: assert page.get_by_text('Немає сумісних вправ.',exact=False).is_visible()
        close()
    print('Ready programs:',len(ready),'nonempty:',delivered,flush=True)
    hit('athlete.generator()')
    page.locator('select[name=level]').select_option('3')
    page.locator('form button.ptMain').click();plan();shot('01-plan');close()
    page.locator('button[onclick^="athlete.card("]').last.click()
    assert page.locator('.course-exercise-page').count()==1;close()
    hit('athlete.custom()')
    assert not page.locator('.fitness-plan-card').count()
    hit('athlete.choose(-1)');page.locator('input[type=search]').fill('Приседание с собственным весом')
    page.locator('#ptOptions button:visible').first.click()
    plan()
    box=page.locator('.fitness-dose');box.locator('summary').click()
    def set_field(i,value):
        field=page.locator('.fitness-dose-fields input').nth(i)
        field.fill(str(value));field.dispatch_event('change')
    set_field(0,2);set_field(1,9);set_field(2,12)
    page.locator('.fitness-plan-card .course-exercise').first.click()
    assert '2 × 9' in page.locator('.course-exercise-page').inner_text() and '12 с відпочинку' in page.locator('.course-exercise-page').inner_text()
    # The older exercise record carries a static repeat string with 3 sets at
    # its starting template. It must not contradict the manually edited dose.
    historical=page.evaluate("boxingLibrary.exercises.find(x=>x.id==='bx_strength_001').repeat")
    assert historical and historical not in page.locator('.course-exercise-page').inner_text()
    assert page.locator('.course-exercise-page ol li').count()>1 # technique retained
    hit('athlete.backToPlan()')
    page.once('dialog',lambda dialog:dialog.accept('QA перевірка карток'))
    hit('athlete.preset()')
    page.reload();hit('roleMenu()');hit('switchRole(true)'); nav(1)
    page.get_by_text('QA перевірка карток ›',exact=True).click()
    plan()
    hit('athlete.start()'); page.wait_for_selector('#ptReps')
    page.locator('#ptReps').fill('7')
    rir=page.locator('[aria-label="Запас повторень"]')
    if rir.count(): rir.select_option('2')
    state=lambda:page.evaluate(read_state)
    for running,escape in [(True,False),(False,True)]:
        r=state()['run']
        if bool(r['since'])!=running:hit('athlete.pause()')
        pre=state()['run'];hit('athlete.liveExercise()'); pause=state()['run']
        assert pause['since'] is None and pause['at']==pre['at'] and pause['ms']>=pre['ms']
        assert '2 × 9' in page.locator('.course-exercise-page').inner_text()
        assert historical not in page.locator('.course-exercise-page').inner_text()
        if escape:close()
        else:hit('athlete.dismissSheet()')
        page.wait_for_function("!modal.open")
        page.wait_for_timeout(100)
        post=state()['run']
        assert bool(post['since'])==running and pre['at']==post['at'] and pre['records']==post['records']
        assert page.locator('#ptReps').input_value()=='7'
        if rir.count():assert rir.input_value()=='2'
    hit('athlete.finish()')
    assert state()['run']['rest']==12 and len(state()['run']['records'])==1 and not action('athlete.liveExercise()').count()
    hit('athlete.finish()');hit('athlete.finish()');hit('athlete.complete(1)')
    assert state()['history'][-1]['records'][0]['reps']==7 and state()['history'][-1]['mode']=='fitness'
    assert 'course' not in state()['history'][-1]
    # Boxing retains its original controls, independent of fitness details.
    nav(4);hit("athlete.switchMode('boxing')");nav(1)
    page.locator('h3:text-is("Готові програми") + div button').first.click()
    assert page.locator('.fitness-plan-page').count()==0
    assert not errors,errors
    print('PASS: home, schedule, quick ×8, featured, courses ×10, catalogue, all ready groups, generated, custom and saved, active/rest/settings/history and boxing guard.',flush=True)
if __name__=='__main__':
    with sync_playwright() as pw:
        opt={'args':['--disable-gpu']}
        if os.environ.get('CHROMIUM_BIN'):opt['executable_path']=os.environ['CHROMIUM_BIN']
        browser=pw.chromium.launch(**opt); page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='no-preference')
        run(page);browser.close()
