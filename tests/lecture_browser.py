"""Optional real-browser test; requires playwright + Chromium and running server."""
import os,sys
from playwright.sync_api import sync_playwright

url=os.environ.get("GESTURELAB_URL","http://127.0.0.1:8092/")
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url)
    page.wait_for_function("window.gestureSceneReady === true",timeout=30000)
    page.locator("#nav-tech").click()
    assert page.locator("#lecture-count").inner_text()=="01 / 12"
    assert page.locator("#lecture-prev").is_disabled()
    page.locator("#tech-presentation").click()
    page.wait_for_function("document.fullscreenElement?.id==='tech-workspace'")
    page.keyboard.press("ArrowRight")
    assert page.locator("#lecture-count").inner_text()=="02 / 12"
    for i in range(12):
        page.locator("#lecture-jump").select_option(str(i))
        assert page.locator(".lecture-slide:visible").count()==1
        assert page.locator("#lecture-count").inner_text()==f"{i+1:02d} / 12"
        if os.environ.get("LECTURE_SCREENSHOTS"):
            os.makedirs(os.environ["LECTURE_SCREENSHOTS"],exist_ok=True)
            page.screenshot(path=os.path.join(os.environ["LECTURE_SCREENSHOTS"],f"{i+1:02d}.png"))
        print(i+1,page.locator(".lecture-slide:visible h2").inner_text(),page.evaluate("({h:document.querySelector('#tech-workspace').scrollHeight,client:document.querySelector('#tech-workspace').clientHeight})"))
    assert page.locator("#lecture-next").is_disabled()
    page.locator("#lecture-jump").select_option("9")
    assert page.locator("#lecture-grip").inner_text()=="DUR"
    # Exercise live view with representative synthetic telemetry, not a real webcam.
    page.evaluate("""async()=>{const {updateLectureLive}=await import('/static/lecture.js');updateLectureLive({active:true,camera_state:'running',x:.25,y:-.4,z:.1,ratio:.12,hand:'Right',hands:1,grip:true,fps:24},null);}""")
    assert page.locator("#lecture-x").inner_text()=="0.250"
    assert page.locator("#lecture-grip").inner_text()=="KAVRA"
    page.locator("#lecture-jump").select_option("11")
    page.locator("#lecture-demo-lab").click()
    page.wait_for_selector("#game-workspace:visible")
    assert page.locator("#mode-title").inner_text()=="Robotik laboratuvar"
    assert not errors,errors
    browser.close()
print("PASS 12 slides, navigation, fullscreen, telemetry, lab exit and no JS errors")
