# Final
Interactive Multimedia Storytelling
# თბილისის არქიტექტურული და კულტურული ევოლუცია
ინტერაქტიული მულტიმედიური ვებ-ისტორია (Interactive Multimedia Storytelling)

## 1. მულტიმედიური ისტორიის კონცეფცია
პროექტი წარმოადგენს ინტერაქტიულ ვებ-აპლიკაციას, რომელიც ასახავს თბილისის არქიტექტურულ და კულტურულ განვითარებას IV საუკუნიდან XXI საუკუნემდე. ერთიანი ნარატიული სისტემა აერთიანებს ტექსტურ თხრობას, ფოტომასალას, ინტერაქტიულ ქრონოლოგიას, გეოგრაფიულ რუკასა და მონაცემთა ვიზუალიზაციას. მომხმარებელს შეუძლია ისტორიის შესწავლა როგორც დამოუკიდებლად (სხვადასხვა კომპონენტთან ინტერაქციით), ასევე ავტომატური ტურის რეჟიმში.

## 2. გამოყენებული ტექნოლოგიები და ბიბლიოთეკები
- **HTML5, CSS3, Vanilla JavaScript (ES6 Modules)** — აპლიკაციის სტრუქტურა, მუქი თემის დიზაინი და მოდულური არქიტექტურა (ფრეიმვორკების გარეშე).
- **Leaflet.js + OpenStreetMap** — ინტერაქტიული რუკა რეალური GPS კოორდინატებით, ფერადი მარკერებით, ქრონოლოგიური მარშრუტით და ფოტო-პოპაპებით.
- **vis-timeline** — მოვლენების ინტერაქტიული ქრონოლოგია ეპოქების ჯგუფებით, მასშტაბირებით (`Zoom In/Out`), სრული ხედის (`Fit`) და წინა/შემდეგი ნავიგაციით.
- **D3.js** — 15 დოკუმენტირებულ ისტორიულ-არქიტექტურულ მოვლენაზე დაფუძნებული ინტერაქტიული სვეტოვანი დიაგრამა.
- **Swiper.js** — ინტერაქტიული მულტიმედიური გალერეა / სლაიდშოუ აღწერებით, მთვლელითა და გადასვლის ანიმაციებით.
- **GSAP + ScrollTrigger** — გვერდის სქროლვის პროგრესის ზოლი და სექციების გამოჩენის ანიმაციები.

## 3. ფაილური სტრუქტურა და მონაცემთა სტრუქტურა (`data.js`)
პროექტში HTML, CSS, JavaScript მოდულები და მონაცემები განცალკევებულია:
- `index.html` — სემანტიკური სტრუქტურა და ბიბლიოთეკების ჩართვა (CDN).
- `styles.css` — დიზაინი, CSS ცვლადები, მუქი რუკის ფილტრი და რესპონსიული განლაგება.
- `state.js` — `EventBus` მოდული კომპონენტებს შორის `CustomEvent` კომუნიკაციისთვის.
- `data.js` — სტრუქტურირებული მონაცემები:
  - `eventsData` (8 მთავარი ძეგლი): `id`, `yearNum`, `year`, `era`, `title`, `category`, `architect`, `coords` (`[lat, lng]`), `image`, `description`.
  - `historicalDataset` (15 რეალური ისტორიული თარიღი D3.js-ისთვის): `id`, `title`, `year`, `era`, `category`.
  - `eraColors` / `eraClasses` — ეპოქების ვიზუალური დიფერენცირებისთვის.
- `gallery.js`, `timeline.js`, `map.js`, `chart.js` — თითოეული კომპონენტის დამოუკიდებელი მოდული.
- `app.js` — მოდულების ინიციალიზაცია, GSAP ანიმაციები, ავტომატური ტური და Lightbox.

## 4. კომპონენტებს შორის ურთიერთქმედების მექანიზმები
კომპონენტები სინქრონიზებულია `state.js`-ში განთავსებული `EventBus`-ის საშუალებით:
1. **რუკა ↔ თაიმლაინი ↔ გალერეა (`eventSelected`):**
   - რუკაზე მარკერზე დაკლიკებისას იხსნება ფოტო-პოპაპი, `vis-timeline`-ზე ავტომატურად ირჩევა და ფოკუსირდება შესაბამისი მოვლენა, განახლდება დეტალური ბარათი და `Swiper` გალერეა გადადის შესაბამის სლაიდზე.
   - თაიმლაინზე მოვლენის არჩევისას (ან წინა/შემდეგი ღილაკების დაჭერისას) რუკა ავტომატურად გადადის (`flyTo`) შესაბამის კოორდინატებზე, გამოყოფს მარკერს და ხსნის ფოტო-პოპაპს.
2. **D3.js გრაფიკი და ეპოქების ფილტრი → თაიმლაინი და რუკა (`eraSelected`):**
   - D3.js დიაგრამის სვეტზე ან ეპოქის ღილაკზე დაკლიკებისას თაიმლაინი იფილტრება შესაბამის ეპოქაზე, ხოლო რუკაზე მკაფიოდ ჩანს მხოლოდ ამ ეპოქის მარკერები.
3. **გალერეა / დეტალური ბარათი → Lightbox:**
   - ნებისმიერ ფოტოზე დაკლიკებით იხსნება სრულეკრანიანი ნახვის რეჟიმი (`Escape` ან `×` ღილაკით დახურვა).

## 5. გამოყენებული გარე წყაროები და მულტიმედიური მასალები
- რუკის ფილები და გეოგრაფიული მონაცემები: **OpenStreetMap** (`tile.openstreetmap.org`).
- შრიფტი: **Google Fonts** (`Noto Sans Georgian`).
- ფოტომასალა: ლოკალური საქაღალდე `images/` (`nariqala.jpg`, `anchiskhati.jpg`, `metekhi.jpg`, `abanotubani.jpg`, `opera.jpg`, `tsu.jpg`, `roads-ministry.jpg`, `peace-bridge.jpg`).

## 6. ხელოვნური ინტელექტისადმი მიწოდებული დავალების ტექსტი (პრომპტი)
> "Hi! I'm building an interactive multimedia storytelling website in Georgian about the architectural and cultural evolution of Tbilisi ('თბილისის არქიტექტურული და კულტურული ევოლუცია') for a university project. Please use only HTML5, CSS3, and Vanilla JavaScript (ES6 modules)—no React, Vue, or other frameworks—along with Leaflet.js, D3.js, vis-timeline, GSAP (with ScrollTrigger), and Swiper.js via CDN. Put all files directly in one folder so I can run it with VS Code Live Server, and use my local photos inside `images/`. Include a Hero section with stats and an Auto-Guided Tour, a Swiper.js gallery with a lightbox, a vis-timeline grouped by 4 eras with zoom/fit/prev/next controls and era filter pills, a Leaflet.js OpenStreetMap dark-themed map with photo popups and a toggleable chronological route, and a D3.js bar chart counting 15 real historical milestones. Connect everything with an EventBus (`CustomEvent`) so interacting with the map, timeline, gallery, and chart stays completely synced, and include a README.md."

## 7. გაშვების ინსტრუქცია
1. გახსენით პროექტის საქაღალდე VS Code-ში.
2. გაუშვით `index.html` **Live Server** გაფართოებით (`http://127.0.0.1:5500/index.html`).
