"""Build the demo copies of Study Hub from the real files.

  python3 build.py                 -> demo.html (for testing and the claude.ai demo)
  python3 build.py SITE_FOLDER     -> also writes SITE_FOLDER/study-hub/ for GitHub Pages:
                                      index.html (demo + class-site top bar) and src/ (the code)

demo = Index.html + fake Google (mock-gas.js) + Code.gs + sample data (demo-seed.js).
The REAL class version is Code.gs + Index.html pasted into Google Apps Script.
"""
import pathlib, re, shutil, sys
here = pathlib.Path(__file__).parent
index = (here / 'Index.html').read_text(encoding='utf-8')
inject = ''.join('<script>\n%s\n</script>\n' % (here / f).read_text(encoding='utf-8')
                 for f in ['mock-gas.js', 'Code.gs', 'demo-seed.js'])
assert index.count('<head>') == 1
SEARCH = ('<meta name="claude:search" content="A free Quizlet-style study site demo for a high school biology class. '
          'Teachers make classes with join codes and study sets; students study with flashcards, learn mode, a match game, '
          'tests and a yellow test-prep certificate, in English, Spanish and Vietnamese.">')
demo = index.replace('<head>', '<head>\n' + inject, 1).replace('<title>Study Hub</title>', '<title>Study Hub (demo)</title>\n' + SEARCH)
(here / 'demo.html').write_text(demo, encoding='utf-8')
print('wrote demo.html', len(demo), 'chars')

if len(sys.argv) > 1:
    site = pathlib.Path(sys.argv[1])
    # Same TOOL KIT v1 block as every other tool, copied from Cell Explorer
    src = (site / 'cell-explorer' / 'index.html').read_text(encoding='utf-8')
    kit = re.search(r'<!-- ===== TOOL KIT v1 START.*?<!-- ===== TOOL KIT v1 END ===== -->', src, re.S).group(0)
    kit = re.sub(r'<div id="kit-bar"[^>]*>',
                 '<div id="kit-bar" data-repo="avilaja-schs.github.io/edit/main/study-hub/src/Index.html?" data-adopt="" data-dark="none">', kit, count=1)
    out = site / 'study-hub'
    (out / 'src').mkdir(parents=True, exist_ok=True)
    page = demo.replace('<body>', '<body>\n' + kit, 1)
    (out / 'index.html').write_text(page, encoding='utf-8')
    for f in ['Code.gs', 'Index.html', 'mock-gas.js', 'demo-seed.js', 'build.py', 'test.js', 'test2.js', 'test3.js', 'test4.js', 'test5.js', 'test6.js', 'test7.js', 'test8.js']:
        shutil.copy(here / f, out / 'src' / f)
    readme = here / 'README.md' if (here / 'README.md').exists() else here.parent / 'README.md'
    if readme.exists() and readme.resolve() != (out / 'README.md').resolve():
        shutil.copy(readme, out / 'README.md')
    print('wrote', out)
