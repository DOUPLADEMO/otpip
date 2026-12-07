# A bannerek összeállítása: python3 epit.py  (sablon.html + méretenkénti elrendezés -> mappák és ZIP-ek)
import os, zipfile
H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: open(os.path.join(H, f), encoding='utf-8').read()
def box(w, h, q, x=16): return f'.lo{{left:{x}px;top:13px;height:22px}}.q{{left:{x}px;top:44px;font-size:{q}px;white-space:nowrap}}.f{{left:{x}px;right:{x}px;top:{44 + q + 16}px}}.s{{left:{x}px;bottom:13px}}.rail{{bottom:40px}}.t{{width:190px;left:{(w - 190) // 2}px;bottom:40px}}.p{{left:{x}px;top:{44 + q + 12}px;font-size:21px;max-width:{w - 2 * x}px}}.go{{right:{x - 4}px;bottom:3px;height:33px;font-size:14px}}.on .s{{display:none}}'
CSS = {
 (300, 250): box(300, 250, 25), (336, 280): box(336, 280, 28, 18),
 (300, 600): '.lo{left:22px;top:26px;height:28px}.q{left:22px;top:84px;right:20px;font-size:46px}.f{left:22px;right:22px;top:262px;flex-direction:column}.f input{flex:none;width:100%;height:46px}.f button{height:46px}.rail{bottom:70px}.t{width:256px;left:21px;bottom:70px}.p{left:22px;top:268px;font-size:30px;max-width:256px}.go{left:22px;top:356px;height:46px}.s{left:22px;bottom:28px;font-size:15px}',
 (640, 360): '.lo{left:30px;top:26px;height:30px}.q{left:30px;top:76px;font-size:46px;white-space:nowrap}.f{left:30px;width:430px;top:146px}.f input,.f button{height:50px;font-size:18px;border-radius:26px}.f button{padding:0 24px}.rail{bottom:26px;left:300px}.t{width:300px;right:30px;bottom:26px}.p{left:30px;top:146px;font-size:34px;max-width:560px}.go{left:30px;bottom:74px;height:48px;font-size:18px;padding:0 24px;border-radius:26px}.s{left:30px;bottom:40px;font-size:15px}',
 (970, 250): '.lo{left:36px;top:26px;height:28px}.q{left:36px;top:72px;font-size:42px;white-space:nowrap}.f{left:36px;width:460px;top:136px}.f input,.f button{height:48px;font-size:18px;border-radius:26px}.f button{padding:0 24px}.rail{bottom:26px;left:520px}.t{width:340px;right:70px;bottom:26px}.p{right:150px;top:16px;font-size:30px;max-width:380px}.go{left:36px;top:136px;height:48px;font-size:18px;padding:0 24px;border-radius:26px}.s{left:36px;bottom:22px;font-size:15px}',
 (728, 90): '.lo{left:16px;top:12px;height:18px}.q{left:16px;top:42px;font-size:22px;white-space:nowrap}.f{left:272px;width:262px;top:25px}.f button{padding:0 12px}.rail{bottom:9px}.t{width:168px;right:10px;bottom:9px}.p{left:262px;top:27px;font-size:18px;max-width:152px}.go{left:424px;top:27px;height:36px;font-size:13px;padding:0 8px}.s{display:none}',
 (320, 100): '.lo{right:10px;top:12px;height:15px}.q{left:12px;top:11px;font-size:17px;white-space:nowrap}.f{left:12px;right:12px;top:46px}.rail,.t,.s{display:none}.p{left:12px;top:46px;font-size:18px;max-width:142px}.go{right:8px;top:46px}',
}
GOOGLE = [(300, 250), (336, 280), (728, 90), (970, 250), (300, 600), (320, 100)]
INDA = [(300, 250), (300, 600), (640, 360), (970, 250)]
logo = open(os.path.join(H, 'logo.png'), 'rb').read(); os.makedirs(os.path.join(H, 'zip'), exist_ok=True)
for kinek, L, at in [('indamedia', INDA, 'true'), ('google', GOOGLE, 'false')]:
    for w, h in L:
        s = rd('sablon.html').replace('@FONT@', rd('font.css')).replace('@CSS@', CSS[w, h]).replace('@ATADAS@', at).replace('@W@', str(w)).replace('@H@', str(h))
        d = os.path.join(H, kinek, f'{w}x{h}'); os.makedirs(d, exist_ok=True)
        open(d + '/index.html', 'w', encoding='utf-8').write(s); open(d + '/logo.png', 'wb').write(logo)
        z = os.path.join(H, 'zip', f'utcanevjatek_{kinek}_{w}x{h}.zip')
        with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
            for n in ('index.html', 'logo.png'): f.write(f'{d}/{n}', n)
        print(kinek, f'{w}x{h}', os.path.getsize(z) // 1024 + 1, 'KB')
