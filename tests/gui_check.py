"""Optional offline browser regression. Requires playwright; CHROME_BIN may select an installed Chromium."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/gui';OUT.mkdir(exist_ok=True,parents=True)
def run(br,mobile):
    c=br.new_context(viewport={'width':390 if mobile else 1366,'height':844 if mobile else 860},has_touch=mobile,is_mobile=mobile,device_scale_factor=2,offline=True)
    requests=[];errors=[]
    p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
    # Replay the same two motifs as our original unseeded demo for sharp captures.
    # Set only the first draw. The next crew still uses the native random source.
    draw="0.18" if mobile else "0.68"
    p.add_init_script("const originalDraw=Math.random; Math.random=()=>{Math.random=originalDraw;return "+draw+";};")
    p.goto((ROOT/'public/index.html').as_uri())
    p.evaluate("""() => {window.visibleCues=[];const t=document.querySelector('#feedback');new MutationObserver(()=>{const v=t.textContent;if(/^[1-4] · /.test(v)) visibleCues.push(v)}).observe(t,{childList:true,subtree:true})}""")
    title=p.locator('#title'); action=p.locator('#action');route=p.locator('#route')
    expect(title).to_have_text('Two players. One pattern.');deck=route.inner_text()
    is_fit=lambda:p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert is_fit();checks=['intro + viewport fit']
    if mobile:
        p.locator('#relax').tap();expect(p.locator('#relax')).to_be_checked();action.tap()
    else: action.click()
    expect(title).to_have_text('Scout: watch three.');expect(p.locator('.pad').first).to_be_disabled()
    expect(title).to_have_text('Scout: play your call.',timeout=6000)
    cue=lambda:p.evaluate('visibleCues.slice()')
    scout=cue();assert len(scout)==3,scout;checks+=['three visible scout cues; pads gated during playback']
    if mobile:
        expect(p.locator('#timing')).to_have_text('Untimed turn');expect(p.locator('#meter')).to_be_hidden()
        p.wait_for_timeout(14500);expect(title).to_have_text('Scout: play your call.')
        checks+=['untimed scout remains open after 14.5 s (standard limit 14 s)']
    else:expect(p.locator('.pad').first).to_be_focused()
    def enter(seq):
        for label in seq:
            i=int(label[0])-1
            if mobile:p.locator('.pad').nth(i).tap()
            else:p.keyboard.press(str(i+1))
    enter(scout);expect(title).to_have_text('Pass the screen.')
    expect(p.locator('#twin')).to_be_hidden();assert route.inner_text()=='CREW 01'
    assert p.locator('.pad.active').count()==0
    checks+=['no last-tap highlight or card name in handoff']
    p.locator('.console').screenshot(path=OUT/('mobile-call.png' if mobile else 'desktop-call.png'))
    p.screenshot(path=OUT/('mobile-handoff.png' if mobile else 'desktop-handoff.png'),full_page=True)
    expect(action).to_be_focused()
    if mobile:action.tap()
    else:p.keyboard.press('Space')
    expect(title).to_have_text('Anchor: watch the tail.')
    expect(title).to_have_text('Anchor: weave all five.',timeout=5000)
    tail=cue()[3:];assert len(tail)==2,tail
    enter(scout+tail);expect(title).to_have_text('Perfect weave.');expect(p.locator('#indicator')).to_have_text('100 / 100')
    expect(action).to_be_focused()
    twin=p.locator('#twin');expect(twin).to_be_visible()
    call=p.locator('#call').text_content();other=p.locator('#other').text_content()
    actual_tail=p.locator('#tail').text_content()
    assert call==' '.join(x[0] for x in scout) and actual_tail==' '.join(x[0] for x in tail)
    assert len(other.split())==3 and all(x!=y for x,y in zip(call.split(),other.split()))
    checks+=['reveal both distinct calls only after both turns', 'receipt matches visible cues']
    p.locator('aside').screenshot(path=OUT/('mobile-detail.png' if mobile else 'desktop-detail.png'))
    p.screenshot(path=OUT/('mobile-receipt.png' if mobile else 'desktop-receipt.png'),full_page=True)
    if mobile:action.tap()
    else:p.keyboard.press('Space')
    expect(title).to_have_text('Two players. One pattern.');newdeck=route.inner_text()
    assert newdeck == 'CREW 02' and deck == 'CREW 01'
    expect(p.locator('#twin')).to_be_hidden()
    assert not p.locator('#call').text_content()
    assert is_fit() and not requests and not errors,(requests,errors);checks+=['handoff + input focus','five inputs via touchscreen' if mobile else 'five inputs via number keys','100/100 result; next crew cleared reveal; no page overflow']
    c.close();return dict(first_draw=float(draw),mode='mobile emulated touch' if mobile else 'desktop mouse + keyboard',route=deck,scout=scout,tail=tail,points=100,alternate_call=other,next_route=newdeck,checks=checks,http_requests=requests,page_errors=errors)
def timed_pointer(b):
    c=b.new_context(viewport={'width':1280,'height':800},offline=True)
    p=c.new_page();p.goto((ROOT/'public/index.html').as_uri());p.clock.install()
    p.locator('#action').click();p.clock.run_for(3440)
    expect(p.locator('#title')).to_have_text('Scout: play your call.')
    p.locator('.pad').nth(1).click();expect(p.locator('#feedback')).to_have_text('Beat 2 of 3')
    p.clock.run_for(14500);expect(p.locator('#title')).to_have_text('Pass the screen.')
    p.locator('#action').click();p.clock.run_for(2600)
    expect(p.locator('#title')).to_have_text('Anchor: weave all five.')
    p.locator('.pad').nth(0).click();p.clock.run_for(20400)
    expect(p.locator('#title')).to_have_text('Relay complete.')
    expect(p.locator('#hint')).to_contain_text('A turn timed out.')
    score=p.locator('#indicator').inner_text();assert int(score.split('/')[0])<=20
    p.locator('#action').click();expect(p.locator('#indicator')).to_have_text('STANDBY')
    c.close();return dict(mode='desktop pointer + controlled browser clock',manual_inputs='one mouse pad per turn',timeouts=['scout 14s','anchor 20s'],score=score,next_crew=True)

if __name__=='__main__':
    with sync_playwright() as w:
        b=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),headless=True)
        report=dict(browser=b.version,runs=[run(b,False),run(b,True),timed_pointer(b)])
        (OUT/'browser.json').write_text(json.dumps(report,indent=2));print(json.dumps(report));b.close()
