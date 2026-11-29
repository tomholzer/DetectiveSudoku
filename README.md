# Detective Sudoku 0.1.0
Static English-language puzzle game. No backend or runtime dependencies.

## GitHub Pages
Create a repository, upload the contents of this folder to main, then Settings > Pages > Source > GitHub Actions. Run Test and deploy in Actions if necessary.

## Tests
Node.js 22: `npm test`.

## MVP limitations
Four furniture types, two layout variants per size, basic unary clues (including numbered rows/columns), singleton propagation, no advanced relational deductions. Browser layout not device-tested. Progress is browser-local. Debug replay and batch UI are not yet included; solver steps are available from solve(). No service worker. Clear character and reset supported; tap a marked cell to erase a single note. No victim is a separate toggle. Correct murderer is checked independently of board completion. The solution is client-side, not protected from inspection.


cd "D:\Texty\PythonVScodium\DetectiveSudoku"
git add .
git commit -m "Update DetectiveSudoku"
git push

cd "D:\Texty\PythonVScodium\DetectiveSudoku"
py -m http.server 8080


cd "D:\Texty\PythonVScodium\DetectiveSudoku"
git add .
git commit -m "Update DetectiveSudoku"
git push