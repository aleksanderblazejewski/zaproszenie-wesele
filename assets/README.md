# Instrukcja personalizacji zaproszenia ślubnego

## 1. Para Młoda i Treści
- Para Młoda: **Emilia i Aleksander**
- Data: **8 sierpnia 2027 (Niedziela), godz. 15:00**
- Ceremonia: Parafia pw. Przemienienia Pańskiego, ul. Sanatoryjna 45, 85-474 Bydgoszcz (Opławiec)
- Przyjęcie: Dwór Hulanka, ul. Pawłówek 6, 85-438 Bydgoszcz

Wszystkie treści (w tym **Plan dnia** w sekcji `#plan` oraz dane Świadków w `#informacje`) można edytować bezpośrednio w pliku `index.html`.

## 2. Zdjęcia i Favikona
Wszystkie zdjęcia są osadzone lokalnie w folderze `assets/images/`:
- `hero.jpg` — zdjęcie główne w sekcji zaproszenia (oraz podgląd Open Graph przy udostępnianiu linku)
- `kosciol.jpg`, `dwor.jpg` — zdjęcia miejsc w sekcji `#miejsca`
- `prasa.jpg` — odbitka z prasy drukarskiej (pierwsze zdjęcie galerii)
- `galeria/zdjecie-*-m.jpg` (miniatury) oraz `galeria/zdjecie-*.jpg` (pełna rozdzielczość do lightboxa)
- `assets/favicon.svg` — złoty monogram `E&A` wyświetlany na karcie przeglądarki

## 3. Animacja koperty i muzyka w tle
- Sekwencja otwierania koperty (`js/envelope.js`, `css/envelope.css`) zawsze odtwarza pełną ceremonię po załadowaniu fontów (`document.fonts.ready`). Pieczęć można kliknąć wcześniej lub poczekać na automatyczne otwarcie; przycisk „Pomiń” i klawisz `Esc` kończą intro natychmiast, a w stopce jest przycisk ponownego odtworzenia.
- Muzyka (`js/audio.js`) uruchamia się z miękkim wejściem (fade-in) od samego początku animacji koperty i można ją w dowolnej chwili wyciszyć lub włączyć przyciskiem w lewym dolnym rogu. Domyślny utwór to nowoczesny, radosny pop weselny (`assets/audio/music.mp3`). Aby użyć własnej piosenki (np. Bruno Mars *„Marry You”* lub utworu z pierwszego tańca), wystarczy podmienić plik `assets/audio/music.mp3`.

## 4. Personalizacja gości (`?gosc=`) i Generator linków (`?para`)
Możesz generować unikalne linki dla każdego z gości (gotowe również do generowania kodów QR na drukowane zaproszenia):
- `index.html?gosc=Sz.+P.+Katarzyno+i+Michale`
- `index.html?gosc=Sz.+P.+Anna+i+Jan+Kowalscy`
- `index.html?gosc=Kochana+Babciu+i+Dziadku`

Imię gościa automatycznie pojawi się na kopercie, w nagłówku zaproszenia oraz w formularzu RSVP. Bez parametru wyświetla się domyślny zwrot **„Drodzy Goście”**.

Generator linków jest ukryty przed Gośćmi — otwórz stronę z dopiskiem `?para` (np. `index.html?para`), a w stopce pojawi się przycisk **Generator linków dla Gości** z trybem pojedynczym (z podglądem) oraz wsadowym (z eksportem CSV).

## 5. Odbiorca odpowiedzi (RSVP)
Na górze pliku `js/rsvp.js` uzupełnij blok `COUPLE`: numer WhatsApp i SMS w formacie `48XXXXXXXXX` (bez `+`) oraz adres e-mail. Puste pole ukrywa dany przycisk; przycisk „Kopiuj treść odpowiedzi” jest zawsze dostępny (do momentu podpięcia backendu).
