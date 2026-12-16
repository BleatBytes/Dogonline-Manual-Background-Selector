// ==UserScript==
// @name        Manual Background Selector - Dogonline
// @namespace   https://github.com/BleatBytes/Dogonline-Manual-Background-Selector
// @version     1.0.4
// @description Lets you choose Dogonline's background manually.
// @author      Valen
// @match       *://*.dogonline.net/*
// @icon        https://dogonline.net/img/decorations/backgrounds/bg_party_pale.png
// @grant       GM_addStyle
// @grant       GM_getValue
// @grant       GM_setValue
// @grant       GM_info
// @downloadURL https://raw.githubusercontent.com/BleatBytes/Dogonline-Manual-Background-Selector/refs/heads/main/Manual%20Background%20Selector%20-%20Dogonline.user.js
// @updateURL https://raw.githubusercontent.com/BleatBytes/Dogonline-Manual-Background-Selector/refs/heads/main/Manual%20Background%20Selector%20-%20Dogonline.user.js
// ==/UserScript==

// If you see/have a background on the site that isn't on this function, FIRST go to your browser console and run the following: console.log(localStorage.getItem("page-background")). THEN report it through me via Github or somesuch by pasting that value, please. This script currently only shows background that are already available to be chosen on the website (via "Randomize").

GM_addStyle(`
    #ManualSelectionScript {
        display: flex;
        flex-direction: row;
        gap: 4px;
    }
    .ManualSelectMenu {
        font-family: inherit;
        font-weight: 400;
        font-size: calc(24px * var(--page-font-scale, 1));
        color: var(--text);
        padding: 4px 6px;
        border: 2px solid var(--border-subtle);
        border-radius: 6px;
        width: auto;
        box-sizing: border-box;
        text-align: start;
    }
    .ManualSelectPreview {
        object-fit: contain;
        aspect-ratio: 1/1;
        max-width: 48px;
        padding: 4px 6px;
        border: 2px solid var(--border-subtle);
        border-radius: 6px;
    }
    .ManualSelectPreview:hover {
        background-color: light-dark(#e9e9ed, #2b2a33);
    }
    .ManualSelectPreview:active {
        padding: 6px 8px;
    }
`);

const observer = new MutationObserver(() => {
    //Checks if the "Settings" element exists. If it does (and didn't exist before), adds the "select" dropdown.
    if (document.getElementById("ManualSelectionScript")) {
        observer.disconnect();
        observeSettings();
    } else if (document.querySelector(".Dialog_modalBody__Sbn3g .SettingsDialog_field__tT62g")) {
        const $divEle = divElement();
        const $selectEle = $divEle.firstChild;
        const $parentDiv = document.querySelector(".SettingsDialog_field__tT62g")
        $parentDiv.insertBefore($divEle, $parentDiv.lastChild);
        defaultHandler($selectEle)
        randomizeHandler($selectEle)

        observer.disconnect();
        observeSettings();
    }
});

// All the different background options. They're separated by "collecetions" based on their associated storage values.
const background = () => {
    let $objs = [
        {"collection": "bats", "prefix_suffix": "suffix", "values": ["purple", "creepy"]},
        {"collection": "checkered", "prefix_suffix": "prefix", "values": ["biscuit"]},
        {"collection": "dots", "prefix_suffix": "suffix", "values": ["modern", "pleasant"]},
        {"collection": "ghosts", "prefix_suffix": "suffix", "values": ["eerie", "ghastly", "pumpkins", "rainbow", "scary_blood", "sunny", "spooky", "too_many_pumpkins"]},
        {"collection": "party", "prefix_suffix": "prefix", "values": ["blue", "dark", "pale"]},
        {"collection": "pawprints", "prefix_suffix": "suffix", "values": ["blue", "beige", "chalk", "cobalt", "green", "grey", "groovy", "mint", "neon", "orange", "pink", "purple", "rainbow", "red", "vampire", "yellow"]},
        {"collection": "paws", "prefix_suffix": "suffix", "values": ["goo", "pumpkin_spice", "purple_spooky", "scary_red"]},
        {"collection": "misc", "prefix_suffix": false, "values": ["cake_sprinkles", "candy_corn", "clouds", "cow", "creepy_pasta", "giraffe", "grass", "hula_hoops", "jazz", "leopard", "metal", "nachos", "red_checker", "starry", "water", "wave", "zany"]}
    ];

    let $assignToVals = function($STR, $COND) {
        if ($COND=="prefix") {return function(x) { return `${$STR}_${x}` }}
        else if ($COND=="suffix") {return function(x) { return `${x}_${$STR}` }}
        else {return function(x) { return `${x}` }};
    }

    let $result = $objs.map((obj) => obj["values"].map($assignToVals(obj["collection"], obj["prefix_suffix"]))).flat().sort()
    return $result
};

// The script's "div" element.
function divElement() {
    const clickChime = new Audio("https://dogonline.net/audio/sfx/ui/click1.mp3");
    // Creates the "select" element.
    const selectElement = () => {
        let $ele = document.createElement("select");
        $ele.classList.add("ManualSelectMenu");
        $ele.name = "backgrounds";

        $ele.addEventListener("change", function() {
            localStorage.setItem("page-background", this.value);
            GM_setValue("page-background", this.value);

            let $URL = `/img/decorations/backgrounds/bg_${this.value}.png`;
            document.documentElement.style.setProperty("--page-bg-image", `url('${$URL}')`);
            document.documentElement.dataset.pageBg = this.value;
            document.querySelector(".SettingsDialog_buttonRow__4iB_C").lastChild.disabled = false;

            this.nextElementSibling.src = defSource(this.value);
            if (document.querySelector("#checkbox-mute-all-sounds").checked == false) { clickChime.volume = (document.querySelector(".SettingsDialog_section__zfLTi input.Slider_numberInput__JpSG2").value)/100; clickChime.play(); };
        })

        let $default = document.createElement("option");
        $default.value = "";
        $default.hidden = true;
        $default.textContent = "Choose a background...";
        $ele.appendChild($default);

        let $arr = background();
        for (let i = 0; i < $arr.length; i++) {
            const $THIS = $arr[i]
            const $NAME = $THIS.replace(/\_+/g, " ").replace(/^./, char => char.toUpperCase())
            const $OPTION = document.createElement("option");
            $OPTION.value = $THIS;
            $OPTION.textContent = $NAME;
            $ele.appendChild($OPTION)

        }
        $ele.value = GM_getValue("page-background", "");
        return $ele
    };

    // Creates the "img" element.
    const imgElement = () => {
        let $ele = document.createElement("img");
        $ele.classList.add("ManualSelectPreview");
        $ele.name = "bg-previews";
        $ele.src = defSource(GM_getValue("page-background"));
        $ele.dataset.dialogBg = "true";

        // Decides whether the Settings pop-up should have a background overlay.
        let $handleOverlay = function($THIS) {
            let $DIALOGBG = document.querySelector(".Dialog_overlay__hxI78");
            let $SETTINGSMODAL = document.querySelector(".Dialog_content__1zkEl");

            if ($THIS.dataset.dialogBg == "true") {
                $THIS.dataset.dialogBg = "false";

                $DIALOGBG.style.setProperty("background-color", "rgba(0,0,0,0)");
                $SETTINGSMODAL.style.setProperty("border", "2px solid var(--border-subtle)");
            } else if ($THIS.dataset.dialogBg == "false") {
                $THIS.dataset.dialogBg = "true";

                $DIALOGBG.style.setProperty("background-color", "rgba(0,0,0,.65)");
                $SETTINGSMODAL.style.setProperty("border", "unset");
            }
        }
        // Makes the "Dark Mode" toggle compatible with this script.
        const $darkModeHandler = (() => {
            const $TOGGLE = document.querySelector("#checkbox-dark-mode");
            $TOGGLE.addEventListener("change", function() {
                if (GM_getValue("page-background") == "") { $ele.src = window.getComputedStyle(document.documentElement).getPropertyValue("--nav-image").match(/(?<=url\().+(?=\))/g)[0] }
            });
        })();

        $ele.addEventListener("click", function() {
            $handleOverlay(this);
            if (document.querySelector("#checkbox-mute-all-sounds").checked == false) { clickChime.volume = (document.querySelector(".SettingsDialog_section__zfLTi input.Slider_numberInput__JpSG2").value)/100; clickChime.play(); };
        });
        return $ele
    };

    const div = document.createElement("div");
    div.id = "ManualSelectionScript";

    div.append(selectElement(), imgElement())
    return div
};

// Defines whether the "img" element's source should be a custom background or the default background upon loading.
function defSource($val = null) {
    if ($val) {
        return `/img/decorations/backgrounds/bg_${$val}.png`
    } else {
        return window.getComputedStyle(document.documentElement).getPropertyValue("--nav-image").match(/(?<=url\().+(?=\))/g)[0]
    }
};

// Makes the "Default" button compatible with this script.
function defaultHandler($sel) {
    const defaultButton = document.querySelector(".SettingsDialog_buttonRow__4iB_C").lastChild;

    // If the user has already selected a theme, makes the "Default" button clickable when closing and opening the "Settings" popup.
    if (localStorage.getItem("page-background") != null) {defaultButton.disabled = false};

    defaultButton.addEventListener("click", function() {
        localStorage.removeItem("page-background");
        GM_setValue("page-background", "");

        document.querySelector(".ManualSelectPreview").src = defSource();

        document.documentElement.style.removeProperty("--page-bg-image");
        this.disabled = true;
        $sel.value = "";
    })
};

// Makes the "Randomize" button compatible with this script. The easiest solution i could come up with is to wait to make sure the page's storage has changed.
// If your internet is slow/you're having issues with the sync between the select menu and the background related to using/spamming "Randomize", raise the number at the end of checkAgain()'s setTimeout(). Also, don't spam it so much.
function randomizeHandler($sel) {
    const randomButton = document.querySelector(".SettingsDialog_buttonRow__4iB_C").firstChild;
    let currentTheme = localStorage.getItem("page-background");
    randomButton.addEventListener("click", function() { storageCheck(currentTheme, $sel) });

    function checkAgain($curr) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if ($curr != localStorage.getItem("page-background")) {
                    resolve(localStorage.getItem("page-background"))
                }
            }, 250)
        })
    }

    function storageCheck($old, $sel) {
        Promise.resolve(checkAgain($old))
        .then((val) => {
            $sel.value = val;
            GM_setValue("page-background", val);
            document.querySelector(".ManualSelectPreview").src = defSource(val);
        })
        .catch((err) => {
            $old = localStorage.getItem("page-background")
            storageCheck($old, $sel)
        })
    }
};

// Initiates the observer. Defining it like this makes it so the observing can be initiated again as needed.
function observeSettings() {
    observer.observe(document.body, {childList: true})
};

// Console message and initial run.
(function() {
    console.log(`%c${GM_info.script.name} - v${GM_info.script.version}.${'\n'}%cTired of hitting the "Randomize" button? I got you ;3${'\n'}If you have any issues, questions or suggestions, please let me know <3${'\n'}Note that the names on the dropdown menu are based on each background's internal name, so they may differ from their in-game names.${'\n'}${'\n'}Rate it on Greasyfork! %chttps://greasyfork.org/en/scripts/610692-manual-background-selector-dogonline${'\n'}${'\n'}%cWatch it on Github! %chttps://github.com/BleatBytes/Dogonline-Manual-Background-Selector${'\n'}${'\n'}%cAnd if you like it so much, send me a ko-fi maybe? %chttps://ko-fi.com/valensart${'\n'}${'\n'}%c---- CHANGELOG ----${'\n'}%cv1.0.4: Added a background preview icon next to the background selection element. Clicking the background preview icon will lower the opacity behind the "Settings" pop-up menu so you can see the page better while changing backgrounds. Made this icon compatible with Dark Mode.${'\n'}Also added sounds so better match the page's sounds when you click on the "Randomize" and "Default" buttons! The audio will only play if "Mute All Sounds" is off.${'\n'}Changed the script's icon to one that's more relevant to it. Also fixed how I accidentally changed the updateURL somehow.${'\n'}%cv1.0.3: Rebuilt header compatibility when using the Default page background. Cleaned up the code a little. Also made the background options sort themselves alphabetically because it was bugging me, though I'm thinking of adding sorting options in the future or somesuch.${'\n'}${'\n'}`,
                    "color: light-dark(#039004, #1bd371); font-style: italic;",
                    "color: default; font-style:default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: light-dark(#005ee4, #78c6ff)",
                    "color: default",
                    "color: light-dark(#8c86a1, #94a596)");
    observeSettings();
})();
