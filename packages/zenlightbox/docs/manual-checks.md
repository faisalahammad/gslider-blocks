# Checks by hand: phones and screen readers

A machine cannot feel a swipe or hear a screen reader. These steps need a person, but no knowledge of testing.

**When:** before the plugin starts to use the library, and before each release that changes the dialog, focus, scrolling, keys, announcements, zoom or an engine.

## How to do it

1. On a computer, in the folder of the repository:

   ```sh
   npm ci --prefix packages/zenlightbox
   npm --prefix packages/zenlightbox run build
   npm --prefix packages/zenlightbox run serve -- --host 0.0.0.0
   ```

2. On a phone in the same Wi-Fi, open `http://<address of the computer>:9410/demo/index.html`. On a Mac, `ipconfig getifaddr en0` prints the address. On the computer itself, use `127.0.0.1`.
3. Find your device in the table and do its parts from top to bottom. **"Yes"** means that you saw or heard exactly what the step says. Everything else is **"no"**; do that step once more, then write down its ID.
4. Fill in the [log](#log). Stop the server with Ctrl+C.

| Row | Device | Do |
| :--- | :--- | :--- |
| D1 | iPhone, Safari, current iOS | [Touch](#touch), [Video](#video) |
| D2 | iPhone, Safari, the iOS before | Touch |
| D3 | iPhone, a second browser | Touch |
| D4 | iPad, Safari, with a trackpad or a mouse | Touch, Video, [Mouse and trackpad](#mouse-and-trackpad) |
| D5 | Android phone, recent, its own browser | Touch, Video |
| D6 | Android phone, middle class, its own browser | Touch |
| D7 | Android phone, Firefox | Touch |
| D8 | Windows, a Chromium browser, then Firefox; with a touch screen if there is one | Mouse and trackpad, Video |
| D9 | Mac, Safari; P-01 to P-04 in Chrome and Firefox too | Mouse and trackpad, Video |
| S1 | Windows, a screen reader, two if possible | [Screen reader](#screen-reader) |
| S2 | Mac, VoiceOver | Screen reader |
| S3 | iPhone, VoiceOver | Screen reader |
| S4 | Android, TalkBack | Screen reader |
| M1 | Any computer, keyboard only | [Keyboard and display](#keyboard-and-display) |

**Phone** in the second column: only a real phone or tablet can answer this step. Nothing else covers it, so do not skip it.

**Waits for** names the issue that has to be merged before the step can be done. Until then write `not run`.

**Remark** means that there is no yes or no. Write down what you saw.

**Zoom needs a file with many pixels.** For T-21 to T-31, T-34, P-01 to P-06, R-05 and R-06 open "The large image" on `stress`. With the smaller images "Zoom in" is grey on an iPad and on a sharp computer screen.

Pages: `index` is `demo/index.html`, `stress` is `demo/stress.html`, `rtl` is `demo/rtl.html`, `csp` is `demo/csp.html`, `calls` is `demo/calls.html`. A name in quotes is a button on the page.

## Touch

Hold the phone upright unless a step says otherwise. Page: `index`.

### Open and close

| ID | | Do | Then |
| :--- | :--- | :--- | :--- |
| T-01 | Phone | Scroll the page until the address bar is small. Press "Open the lightbox" | The dark layer covers the whole screen, with no strip of the page at an edge |
| T-02 | Phone | Drag up and down on the dark part, then on the X, then with two fingers | The page behind does not move |
| T-03 | Phone | Turn the phone sideways and back | No strip of the page shows, and the X is never under the camera or a rounded corner |
| T-04 | | Swipe left, then right | One swipe, one image |
| T-05 | | Tap an arrow | The image changes once and at once |
| T-06 | Phone | Tap the dark part twice, quickly | The lightbox closes, and nothing behind it is pressed |
| T-07 | Phone | Tap "Open the lightbox" twice, quickly | The lightbox is open and stays open |
| T-08 | Phone | Android only: go back with the gesture or the button of the phone | The lightbox closes, and the page is still there |
| T-09 | Phone | iPhone and iPad only: swipe in from the left edge of the screen | Remark: what happens, and whether the lightbox still works afterwards |
| T-10 | Phone | Close. Make the page larger with two fingers, then open the lightbox | The X can be reached, and it closes |
| T-35 | Phone | Press "Open with captions". Pull the image down a little and hold it, then let go. Pull it down half the screen and let go | The image goes with the finger and comes back. The second time the lightbox closes, and the page is not loaded again |
| T-36 | Phone | The same with a zoomed image, and with a finger on the long caption of the second image | The image moves inside its frame and the caption scrolls. Nothing closes |

### Captions, thumbnails and other controls

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| T-11 | Phone | "Open with captions", go to image 2, move the long text with one finger | The text scrolls. The image and the page stay | |
| T-12 | Phone | Scroll that text to its end, upright and sideways | The last line is not under the bar at the bottom of the screen | |
| T-13 | Phone | Swipe on the image above the text | The image changes | |
| T-14 | Phone | iPhone only: look for a button "Enter fullscreen" | There is none | |
| T-15 | Phone | iPad and Android: go into fullscreen and out again | Both work, and the lightbox stays open. Remark: is a control missing in fullscreen? | |
| T-16 | Phone | "Open with thumbnails", swipe along the row of small images | The row moves, the large image does not change, and the row is not under the bar at the bottom | |
| T-17 | Phone | Close, turn the phone sideways, open the same again | The row is hidden, and its button shows it | |
| T-18 | Phone | "Open with controls that fade", wait until they fade, tap the image | The controls come back. The lightbox stays open with the same image | |
| T-19 | Phone | Wait again, tap where an arrow was | One image further, not two | |
| T-20 | Phone | "Open with a slideshow", start it, tap the image once | The images go on changing | |

### Zoom with fingers

Page: `stress`, "The large image". The numbers in the images help you to see whether a place stays where it was.

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| T-21 | Phone | Spread two fingers on a number near a corner | The number stays under the fingers. The page and the buttons do not grow | |
| T-22 | Phone | Bring the fingers together | The image fits the screen again, and the next swipe changes it | |
| T-23 | Phone | Put one finger down, move it a little, add the second | The image does not change to another one | |
| T-24 | Phone | Zoom in, drag to all four sides | The image follows the finger and stops at its edges | |
| T-25 | Phone | At the left and the right edge, drag on outward | The next image comes, and it is not zoomed | |
| T-26 | Phone | Zoom in, lift one finger, drag on with the other | No jump | |
| T-27 | Phone | Zoom in, turn the phone | The whole image fits the screen | |
| T-28 | Phone | Double tap a number near a corner, twenty times in all, the first right after a swipe | At least 19 of 20 are followed: one zooms in at that number, the next one back | |
| T-29 | Phone | Zoom roughly for 30 seconds, also with a third finger | Nothing hangs, reloads or stays half zoomed | |
| T-30 | Phone | Zoom in and start a drag at the very edge of the screen | Nothing is stuck afterwards | |
| T-31 | Phone | Zoom in and out ten times | The page does not reload | |
| T-34 | Phone | Zoom in, drag quickly and let go | The image glides on, slows down and stops at its edge. Remark: does it feel right? | |

### Settings of the phone

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| T-32 | Phone | Turn on "Reduce motion" (Android: "Remove animations"), reload, open, tap an arrow | The images change without sliding. Turn the setting off again | |
| T-33 | Phone | On `rtl`, open the gallery, tap the left arrow, then swipe to the right | Both go forward: 1, 2, 3 | |

## Mouse and trackpad

Page: `stress`, "The large image", with the pointer over the image. P-07: any page.

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| P-01 | | Spread two fingers on the trackpad | The image grows around the pointer. The page and the buttons do not | |
| P-02 | | Move two fingers up and down on the trackpad | The zoom is smooth, not too fast and not too slow | |
| P-03 | | Turn a mouse wheel by one notch | A comfortable step. Remark: too large, too small? | |
| P-04 | | Hold Ctrl and turn the wheel; on a Mac also in Firefox | The image zooms. The page does not zoom or scroll | |
| P-05 | Phone | D4 only: zoom with the trackpad, then with two fingers on the screen | Both have the same speed | |
| P-06 | | D8 with a touch screen: zoom and drag with a finger, then with the mouse, in turn | Neither disturbs the other | |
| P-07 | | Go into fullscreen | It works, and Escape leaves it. Remark: is a control missing? | |

## Video

Page: `index`. The players load from YouTube and Vimeo, so the device needs the internet.

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| V-01 | Phone | "Open a video with captions", press play | It plays inside the lightbox. If "This item could not be loaded." comes instead, note it with the version of the system | |
| V-02 | Phone | Go into the fullscreen of the video itself, turn the phone, go out again | The lightbox is still there; the arrows and the X work | |
| V-03 | | On a computer: go into the fullscreen of the lightbox, then into that of the video, and out of the video | The button of the lightbox says what a press will do | |
| V-04 | | "Open a YouTube and a Vimeo video", look before you press | You see a play button and the line "Playing this video loads content from YouTube." No player yet | |
| V-05 | Phone | Press the play button once | Remark: does the video start, or does it ask for a second tap? The same for Vimeo | |
| V-06 | | While it plays with sound, go to the next item. Go back, play again, press the X | Silence at once, both times | |
| V-07 | | On a computer: play, click into the player, press Escape | Remark: does the lightbox close? | |

## Screen reader

Page: `index`. On a computer use the keyboard, on a phone swipe and double tap. The texts are the English ones of the library. A reader may add words such as "button" or "dialog".

| ID | | Do | You hear | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| R-01 | | Open "Open with all zoom buttons" | "Media viewer", once | |
| R-02 | | Go through everything there is, to the end and back | "Close", "Zoom out", "Reset zoom", "Zoom in", "Previous", "Next". Never something of the page behind, such as "Clicked 0 times" | |
| R-03 | | Press "Next" once | One sentence: "Image 2 of 4: Grid 2" | |
| R-04 | | On a computer: hold the right arrow key for two seconds, let go | One sentence, at the end | |
| R-05 | | On `stress`, "The large image": press "Zoom in" three times, quickly | One zoom level, the last one, "Zoom 250%" | |
| R-06 | | Go through the controls again while the image is zoomed | Also "Move image up", "Move image down", "Move image left", "Move image right" | |
| R-07 | | Close | You are on the button that opened it | |
| R-08 | | "Open with captions", press "Next" | The position and the caption, once | |
| R-09 | | "Open a YouTube and a Vimeo video", go to the play button | "Play video: A talk about players" | |
| R-10 | | On `stress`, press "missing.png" | "Image 1 of 3: This item could not be loaded.", once. "Try again" can be reached | |
| R-11 | | "Open with thumbnails", go through the row | Each small image once, with position and text, and one of them as the current one | |
| R-12 | | Press "Hide thumbnails" | The button is now "Show thumbnails" | |
| R-13 | | "Open with a slideshow", press "Play slideshow", wait for three images | "Slideshow started", and nothing for each image | |
| R-14 | | Go to "Pause slideshow" and press it at once | "Slideshow paused", and it stays paused | |
| R-15 | | "Open with controls that fade", wait ten seconds, go to the next control | It is spoken, and it can be seen | |
| R-16 | | On `rtl`, do R-01, R-03 and R-07 | The same, in the language of the page | |

## Keyboard and display

Page: `index`, "Open with all zoom buttons". Put the mouse away. In Safari on a Mac, use Option+Tab for Tab.

| ID | | Do | Then | Waits for |
| :--- | :--- | :--- | :--- | :--- |
| K-01 | | Press Tab until you are back where you began, once fitted and once zoomed | Every control is reached, each with a clear ring around it | |
| K-02 | | Go to "Next", switch to another program and back, press Enter | The next image comes | |
| K-03 | | Set the browser to 200 %, then to 400 % | Every control can be seen and pressed | |
| K-04 | | Turn on a contrast theme (Windows: "Contrast themes"), do K-01 | Every control and its ring can be seen | |
| K-05 | | Turn on "Reduce motion", reload, press the right arrow key | The images change without sliding | |
| K-06 | | On `rtl`, press the left arrow key | It goes forward | |
| K-07 | | On `csp`, press "Image", go into fullscreen and out, close | Both work, and nothing stands under "Violations" | |
| K-08 | | On `calls`, go to the first link of each list and to the button "Open the third image". Press Enter, then Escape | Each opens, and afterwards the ring is around the same link or button | |
| K-09 | | Go into fullscreen. Hold Escape for two seconds and let go, then press it again | The first press only leaves fullscreen, however long you hold it. The second closes the lightbox | |

## When a step says "no"

Open one bug issue for each step, under #1536, with the step, the row and the versions. The library is not used on a site while one of these is true:

- a visitor cannot close the lightbox,
- a screen reader reaches the page behind,
- sound goes on after closing,
- a control has no name.

## Log

Newest first. An entry is never changed afterwards. A row that nobody did is `not run`, with the reason.

### 2026-12-28, version 0.1.0, commit 96d3a36, simulator

A first pass in the iOS Simulator, not on a real phone. It says nothing about the feel of a gesture, the speed of a device, a real camera cutout or a spoken screen reader. The rows with real devices are still to be done.

| Row | System and browser | Screen reader | Result | Steps with "no" | Issues | Not run | Remarks |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D1, simulator only | iOS 27.3, Safari, iPhone 17 (simulator) | | `pass` for the steps that were done, after two fixes | At first: T-35, T-10 | #2164, #2169, both merged and done again | T-08 and T-15: not for an iPhone. T-09, T-12, T-17, T-20, T-23, T-26, T-29 to T-32, T-34, V-02: not tried, or only in part. Vimeo in V-05 and V-06: its player fails in the simulator, also without the lightbox | Done before #2169 and not again after it: all steps but T-10. T-33 and T-36: only in part. V-05: YouTube asks for a second tap. V-06: the frame is gone after a change and after closing; sound was not listened to. On a page enlarged with two fingers, the strip behind the bar of Safari is white |
| D2 to D9 | | | `not run` | | | No such device at hand | |
| S1 to S4 | | | `not run` | | | No screen reader was listened to | |
| M1 | | | `not run` | | | Not done by hand | |

### Example: YYYY-MM-DD, version 0.1.0, commit abcdef0, name

| Row | System and browser | Screen reader | Result | Steps with "no" | Issues | Not run | Remarks |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D1 | iOS 00.0, Safari | | `fail` | T-12 | #0000 | T-14: no such button yet | T-09: … |
