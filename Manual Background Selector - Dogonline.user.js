// ==UserScript==
// @name        Manual Background Selector - Dogonline
// @namespace   https://github.com/BleatBytes/Dogonline-Manual-Background-Selector
// @version     1.0.1
// @description Lets you choose Dogonline's background manually.
// @author      Valen
// @match       *://*.dogonline.net/*
// @icon        https://icons.duckduckgo.com/ip2/dogonline.net.ico
// @grant       GM_addStyle
// @grant       GM_getValue
// @grant       GM_setValue
// @grant       GM_info
// @updateURL   https://raw.githubusercontent.com/BleatBytes/Dogonline-Manual-Background-Selector/refs/heads/main/Manual%20Background%20Selector%20-%20Dogonline.user.js
// @downloadURL https://raw.githubusercontent.com/BleatBytes/Dogonline-Manual-Background-Selector/refs/heads/main/Manual%20Background%20Selector%20-%20Dogonline.user.js
// ==/UserScript==

GM_addStyle(`
    #ManualSelectionScript {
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
`);

const observer = new MutationObserver(setupHTML);

// All the different background options. They're separated by "collecetions" based on their associated storage values.
// If you see have a background on the site that isn't on this function, FIRST go to your browser console and run the following: console.log(localStorage.getItem("page-background")). THEN report it through me via Github or somesuch by pasting that value, please. This script currently only shows background that are already available to be chosen on the website (via "Randomize").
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

    let $assignToVals = function(str, cond) {
        if (cond=="prefix") {return function(x) { return `${str}_${x}` }}
        else if (cond=="suffix") {return function(x) { return `${x}_${str}` }}
        else {return function(x) { return `${x}` }};
    }

    let $result = $objs.map((obj) => obj["values"].map($assignToVals(obj["collection"], obj["prefix_suffix"]))).flat()
    return $result
};

// Creates the "select" element.
const selectElement = () => {
    let $ele = document.createElement("select");
    $ele.id = "ManualSelectionScript";
    $ele.name = "backgrounds";

    $ele.addEventListener("change", function() {
        localStorage.setItem("page-background", this.value);

        GM_setValue("page-background", this.value);
        let $URL = `/img/decorations/backgrounds/bg_${this.value}.png`;
        document.documentElement.style.setProperty("--page-bg-image", `url('${$URL}')`);
        document.querySelector(".SettingsDialog_buttonRow__4iB_C").lastChild.disabled = false;
        document.documentElement.style.setProperty("--nav-image", "none");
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
    $ele.value = GM_getValue("page-background", "")
    return $ele
};

// Making the "Default" button compatible with this script.
function defaultHandler($sel) {
    const defaultButton = document.querySelector(".SettingsDialog_buttonRow__4iB_C").lastChild;
    const themeDetect = () => {
        if (localStorage.getItem("theme")=="light") {
            return "/img/ui/nav_day.png"
        } else {
            return "/img/ui/nav_dark.png"
        }
    };
    // If the user has already selected a theme, makes the "Default" button clickable when closing and opening the "Settings" popup.
    if (localStorage.getItem("page-background") != null) {defaultButton.disabled = false};

    defaultButton.addEventListener("click", function() {
        localStorage.removeItem("page-background");
        GM_setValue("page-background", "");

        document.documentElement.style.removeProperty("--page-bg-image");
        this.disabled = true;
        $sel.value = "";
        document.documentElement.style.setProperty("--nav-image", `url('${themeDetect()}')`);
    })
};

// Making the "Randomize" button compatible with this script. The easiest solution i could come up with is to wait to make sure the page's storage has changed.
// If you're a user reading this (and assuming you're a little userscript-savvy): if your internet is slow/you're having issues with the sync between the select menu and the background related to using/spamming "Randomize", raise the number at the end of checkAgain()'s setTimeout(). Also, don't spam it so much.
function randomizeHandler($sel) {
    const randomButton = document.querySelector(".SettingsDialog_buttonRow__4iB_C").firstChild;
    let currentTheme = localStorage.getItem("page-background");
    randomButton.addEventListener("click", function() { storageCheck(currentTheme, $sel) });

    function checkAgain($curr) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            console.log("checkAgain:\n--- $curr: "+$curr+"\n--- localStorage: "+localStorage.getItem("page-background"))
            if ($curr != localStorage.getItem("page-background")) {
                resolve(localStorage.getItem("page-background"))
            }
        }, 250)
    })
    }

    function storageCheck($old, $sel) {
        Promise.resolve(checkAgain($old))
        .then((val) => {
            console.log("Setting value to "+val)
            $sel.value = val;
            GM_setValue("page-background", val)
        })
        .catch((err) => {
            console.log("Updating $old from "+$old+" to "+localStorage.getItem("page-background"))
            $old = localStorage.getItem("page-background")
            storageCheck($old, $sel)
        })
    }
};

// Callback function for observer. Checks if the "Settings" element exists. If it does (and didn't exist before), adds the "select" dropdown.
function setupHTML () {
    if (document.getElementById("ManualSelectionScript")) {
        observer.disconnect();
        observeSettings();
    } else if (document.querySelector(".Dialog_modalBody__Sbn3g .SettingsDialog_field__tT62g")) {
        const selectEle = selectElement();
        const parentDiv = document.querySelector(".SettingsDialog_field__tT62g")
        parentDiv.insertBefore(selectEle, parentDiv.lastChild);
        defaultHandler(selectEle)
        randomizeHandler(selectEle)

        observer.disconnect();
        observeSettings();
    }
};

// Initiates the observer. Defining it like this makes it so the observing can be initiated again as needed.
function observeSettings() {
    observer.observe(document.body, {childList: true})
};

// Console message and initial run.
(function() {
    console.log(`%c${GM_info.script.name} - v${GM_info.script.version}.${'\n'}%cTired of hitting the "Randomize" button? I got you ;3${'\n'}If you have any issues, questions or suggestions, please let me know <3${'\n'}Note that the names on the dropdown menu are based on each background's internal name, so they may differ from their in-game names.${'\n'}${'\n'}Rate it on Greasyfork! %chttps://greasyfork.org/en/scripts/610692-manual-background-selector-dogonline${'\n'}${'\n'}%cWatch it on Github! %chttps://github.com/BleatBytes/Dogonline-Manual-Background-Selector${'\n'}${'\n'}%cAnd if you like it so much, send me a ko-fi maybe? %chttps://ko-fi.com/valensart${'\n'}${'\n'}%c---- CHANGELOG ----%c${'\n'}v1.0.1: Initial public release.${'\n'}${'\n'}`,
                    "color: light-dark(#039004, #1bd371); font-style: italic;",
                    "color: default; font-style:default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: default; font-style:default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: default; font-style:default",
                    "color: light-dark(#f407b2, #f97be5)",
                    "color: light-dark(#005ee4, #78c6ff)",
                    "color: default; font-style:default" );
    observeSettings();
})();
