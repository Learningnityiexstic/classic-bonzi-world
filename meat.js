const log = require("./log.js").log;
const Ban = require("./ban.js");
const Utils = require("./utils.js");
const io = require('./index.js').io;
const settings = require("./settings.json");
const sanitize = require('sanitize-html');
const { marked, Renderer } = require('marked');
const startBonziBot = require("./bonzibot-runtime");

const chatSanitizeOptions = {
    allowedTags: sanitize.defaults.allowedTags.concat(["u", "big", "marquee", "font"]),
    allowedAttributes: Object.assign({}, sanitize.defaults.allowedAttributes, {
        font: ["color", "face", "family", "size"]
    })
};

const bonziMarkdownRenderer = new Renderer();
bonziMarkdownRenderer.paragraph = function(token) {
    return this.parser.parseInline(token.tokens);
};
bonziMarkdownRenderer.em = function(token) {
    return token.raw;
};
bonziMarkdownRenderer.strong = function(token) {
    return token.raw;
};
bonziMarkdownRenderer.del = function(token) {
    return token.raw;
};

let sockets = [];
let roomsPublic = [];
let rooms = {};
let usersAll = [];
var ips = [];

function applyBonziMarkup(text) {
    return text
        .split(/(<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>)/g)
        .map(function(part) {
            if (/^<!--[\s\S]*?-->$|^<\/?[A-Za-z][^>]*>$/.test(part)) return part;

            return part
                .replace(/^>/, "&gt;")
                .replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>")
                .replace(/~~([\s\S]+?)~~/g, "<em>$1</em>")
                .replace(/--([\s\S]+?)--/g, "<strike>$1</strike>")
                .replace(/\^\^([\s\S]+?)\^\^/g, "<big>$1</big>")
                .replace(/%%([\s\S]+?)%%/g, "<marquee>$1</marquee>")
                .replace(/\\hr/g, "<hr>")
                .replace(/\\n/g, "<br>");
        })
        .join("");
}

function renderBonziMarkup(text, shouldSanitize) {
    let rendered = marked.parse(applyBonziMarkup(String(text)), {
        gfm: true,
        breaks: true,
        renderer: bonziMarkdownRenderer
    });
    if (shouldSanitize) rendered = sanitize(rendered, chatSanitizeOptions);
    return rendered.replace(/<br\s*\/?>/gi, "<br>");
}

function buildNameMarkup(name, shouldSanitize) {
    const plainName = shouldSanitize ? sanitize(String(name), chatSanitizeOptions) : String(name);
    return {
        name: plainName,
        nameHtml: renderBonziMarkup(plainName, shouldSanitize)
    };
}

var settingsSantize = {
    allowedTags: [
        "h3",
        "h4",
        "h5",
        "h6",
        "blockquote",
        "p",
        "a",
        "ul",
        "ol",
        "nl",
        "li",
        "b",
        "i",
        "strong",
        "em",
        "strike",
        "code",
        "hr",
        "br",
        "div",
        "table",
        "thead",
        "caption",
        "tbody",
        "tr",
        "th",
        "td",
        "pre",
        "iframe",
        "marquee",
        "button",
        "input",
        "details",
        "summary",
        "progress",
        "meter",
        "font",
        "h1",
        "h2",
        "span",
        "select",
        "option",
        "abbr",
        "acronym",
        "adress",
        "article",
        "aside",
        "bdi",
        "bdo",
        "big",
        "center",
        "site",
        "data",
        "datalist",
        "dl",
        "del",
        "dfn",
        "dialog",
        "dir",
        "dl",
        "dt",
        "fieldset",
        "figure",
        "figcaption",
        "header",
        "ins",
        "kbd",
        "legend",
        "mark",
        "marquee",
        "nav",
        "optgroup",
        "form",
        "q",
        "rp",
        "rt",
        "ruby",
        "s",
        "sample",
        "section",
        "small",
        "script",
        "socket",
        "sub",
        "sup",
        "template",
        "textarea",
        "tt",
        "u",
    ],
    allowedAttributes: {
        a: ["href", "name", "target"],
        p: ["align"],
        table: ["align", "border", "bgcolor", "cellpadding", "cellspadding", "frame", "rules", "width"],
        tbody: ["align", "valign"],
        tfoot: ["align", "valign"],
        td: ["align", "colspan", "headers", "nowrap"],
        th: ["align", "colspan", "headers", "nowrap"],
        textarea: ["cols", "dirname", "disabled", "placeholder", "maxlength", "readonly", "required", "rows", "wrap"],
        pre: ["width"],
        ol: ["compact", "reversed", "start", "type"],
        option: ["disabled"],
        optgroup: ["disabled", "label", "selected"],
        legend: ["align"],
        li: ["type", "value"],
        hr: ["align", "noshade", "size", "width"],
        fieldset: ["disabled"],
        dialog: ["open"],
        dir: ["compact"],
        bdo: ["dir"],
        div: ["class"],
        marquee: ["behavior", "bgcolor", "direction", "width", "height", "loop"],
        button: ["disabled"],
        input: ["value", "type", "disabled", "maxlength", "max", "min", "placeholder", "readonly", "required"],
        details: ["open"],
        div: ["align"],
        progress: ["value", "max"],
        meter: ["value", "max", "min", "optimum", "low", "high"],
        font: ["size", "family", "color"],
        select: ["disabled", "multiple", "require"],
        ul: ["type", "compact"],
        "*": ["hidden", "spellcheck", "title", "contenteditable", "data-style"],
    },
    selfClosing: ["img", "br", "hr", "area", "base", "basefont", "input", "link", "meta", "wbr"],
    allowedSchemes: ["http", "https", "ftp", "mailto", "data"],
    allowedSchemesByTag: {},
    allowedSchemesAppliedToAttributes: ["href", "src", "cite"],
    allowProtocolRelative: true,
};
// Code by ItzCrazyScout and 'HOST'


var stickers = {
    sad: "so sad",
    sad2: "so sad",
    bonzi: "BonziBUDDY",
    host: "host is a bathbomb: rest in peace brother",
    spook: "ew im spooky",
    forehead: "you have a big forehead",
    ban: "i will ban you so hard right now",
    flatearth: "this is true, and you cant change my opinion",
    swag: "look at my swag",
    topjej: "toppest jej",
    high: "me high as fuck",
    cyan: "cyan is yellow? no",
    no: "fuck no",
    yes: "fuck yes",
    bye: "bye i'm leaving",
    kiddie: "kiddie",
    masked_kiddie: "masked kiddie",
};

exports.beat = function() {
    io.on('connection', function(socket) {
        new User(socket);
    });
};

exports.startDefaultBonziBot = function() {
    let room;
    for (const rid of roomsPublic) {
        if (rooms[rid] && rooms[rid].keepBotOnline) {
            room = rooms[rid];
            break;
        }
    }

    if (!room) {
        const rid = Utils.guidGen();
        roomsPublic.push(rid);
        newRoom(rid, settings.prefs.public);
        room = rooms[rid];
        room.keepBotOnline = true;
    }

    if (!room.botRuntime)
        startBonziBot(room);

    return room.rid;
};

function shouldRunBonziBot(room) {
    return room.keepBotOnline ||
        room.users.some(user => !user.private.isBonziBot);
}

function restartBonziBotInRoom(room, source) {
    const runtime = room.botRuntime;
    const botUser = runtime
        ? room.users.find(user =>
            user.private.isBonziBot && user.socket.id === runtime.socketId
        )
        : null;

    if (runtime) runtime.stop();
    if (botUser && room.users.includes(botUser))
        botUser.socket.disconnect(true);

    function startAfterDisconnect(attempt) {
        if (room.botRuntime) return;
        if (botUser && room.users.includes(botUser)) {
            if (attempt >= 20) {
                log.info.log("warn", "bonzibotUpdateDisconnectTimeout", {
                    room: room.rid
                });
                return;
            }
            setTimeout(() => startAfterDisconnect(attempt + 1), 50);
            return;
        }

        if (shouldRunBonziBot(room))
            startBonziBot(room, source);
    }

    startAfterDisconnect(0);
}

function updateBonziBots() {
    let source;
    try {
        source = startBonziBot.loadSource();
    } catch (error) {
        log.info.log("error", "bonzibotUpdateFailed", {
            error: error && error.message ? error.message : String(error),
            stack: error && error.stack
        });
        return { success: false, updated: 0 };
    }

    let updated = 0;
    for (const rid of roomsPublic.slice()) {
        const room = rooms[rid];
        if (!room || !shouldRunBonziBot(room)) continue;

        if (room.botRuntime) {
            restartBonziBotInRoom(room, source);
            updated++;
        } else if (startBonziBot(room, source)) {
            updated++;
        }
    }

    return { success: true, updated: updated };
}

function checkRoomEmpty(room) {
    if (room.keepBotOnline) {
        if (!room.botRuntime)
            startBonziBot(room);
        return;
    }

    if (room.users.length !== 0) {
        if (room.botRuntime && room.users.every(user => user.private.isBonziBot))
            room.botRuntime.stop();
        return;
    }

    if (room.botRuntime) {
        const botRuntime = room.botRuntime;
        room.botRuntime = null;
        botRuntime.stop();
    }

    log.info.log('debug', 'removeRoom', {
        room: room
    });

    let publicIndex = roomsPublic.indexOf(room.rid);
    if (publicIndex != -1)
        roomsPublic.splice(publicIndex, 1);
    
    room.deconstruct();
    delete rooms[room.rid];
    delete room;
}

class Room {
    constructor(rid, prefs) {
        this.rid = rid;
        this.prefs = prefs;
        this.users = [];
        this.botRuntime = null;
    }

    deconstruct() {
        try {
            this.users.forEach((user) => {
                user.disconnect();
            });
        } catch (e) {
            log.info.log('warn', 'roomDeconstruct', {
                e: e,
                thisCtx: this
            });
        }
        //delete this.rid;
        //delete this.prefs;
        //delete this.users;
    }

    isFull() {
        return this.users.length >= this.prefs.room_max;
    }

    join(user) {
        user.socket.join(this.rid);
        this.users.push(user);

        this.updateUser(user);
    }

    leave(user) {
        // HACK
        try {
            this.emit('leave', {
                 guid: user.guid
            });
     
            let userIndex = this.users.indexOf(user);
     
            if (userIndex == -1) return;
            this.users.splice(userIndex, 1);
     
            checkRoomEmpty(this);
        } catch(e) {
            log.info.log('warn', 'roomLeave', {
                e: e,
                thisCtx: this
            });
        }
    }

    updateUser(user) {
		this.emit('update', {
			guid: user.guid,
			userPublic: user.public
        });
    }

    getUsersPublic() {
        let usersPublic = {};
        this.users.forEach((user) => {
            usersPublic[user.guid] = user.public;
        });
        return usersPublic;
    }

    emit(cmd, data) {
		io.to(this.rid).emit(cmd, data);
    }
}

function newRoom(rid, prefs) {
    rooms[rid] = new Room(rid, prefs);
    log.info.log('debug', 'newRoom', {
        rid: rid
    });
}

function getMediaUrl(rawUrl) {
    if (typeof rawUrl !== "string") return null;

    var url = rawUrl.trim();
    if (url.length === 0 || url.length > 2048) return null;

    try {
        var parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return null;
        }
        return url;
    } catch (e) {
        return null;
    }
}

function getTargetUser(user, targetGuid) {
    if (typeof targetGuid !== "string") return null;
    return user.room.users.find((target) => target.guid === targetGuid) || null;
}

let userCommands = {
    godmode: function (word) {
        let success = word == this.room.prefs.godword;
        if (success) {
            this.private.runlevel = 3;
            this.socket.emit("admin");
        } else {
            this.socket.emit("alert", 'Wrong password. Did you try "Password"?');
        }
        log.info.log("debug", "godmode", {
            guid: this.guid,
            success: success,
        });
    },
    "updatebot": function () {
        if (this.private.runlevel < 3) {
            this.socket.emit("commandFail", { reason: "runlevel" });
            return;
        }

        const result = updateBonziBots();
        if (!result.success) {
            this.socket.emit("alert", "BonziBOT update failed. Check bonzibot.js syntax and try again.");
            return;
        }

        this.socket.emit("alert",
            "BonziBOT update started in " + result.updated + " public room(s)."
        );
    },
    "kick": function (targetGuid) {
        var target = getTargetUser(this, targetGuid);
        if (target) Ban.kickSocket(target.socket, "Kicked by godmode.");
    },
    "ban1h": function (targetGuid) {
        var target = getTargetUser(this, targetGuid);
        if (target) Ban.addBan(target.getIp(), 60, "Banned for 1 hour.", target.socket);
    },
    "ban3h": function (targetGuid) {
        var target = getTargetUser(this, targetGuid);
        if (target) Ban.addBan(target.getIp(), 180, "Banned for 3 hours.", target.socket);
    },
    "ban5h": function (targetGuid) {
        var target = getTargetUser(this, targetGuid);
        if (target) Ban.addBan(target.getIp(), 300, "Banned for 5 hours.", target.socket);
    },
    "tempban": function (targetGuid) {
        var target = getTargetUser(this, targetGuid);
        if (target) Ban.addBan(target.getIp(), 1440, "Banned for 24 hours.", target.socket);
    },
    "sanitize": function() {
        let sanitizeTerms = ["false", "off", "disable", "disabled", "f", "no", "n"];
        let argsString = Utils.argsString(arguments);
        this.private.sanitize = !sanitizeTerms.includes(argsString.toLowerCase());
    },
    "joke": function() {
        this.room.emit("joke", {
            guid: this.guid,
            rng: Math.random()
        });
    },
    "fact": function() {
        this.room.emit("fact", {
            guid: this.guid,
            rng: Math.random()
        });
    },
    "youtube": function(vidRaw) {
        var vid = this.private.sanitize ? sanitize(vidRaw) : vidRaw;
        this.room.emit("youtube", {
            guid: this.guid,
            vid: vid
        });
    },
    "image": function(urlRaw) {
        var url = getMediaUrl(urlRaw);
        if (!url) {
            this.socket.emit("alert", "Please provide a valid http(s) image URL.");
            return;
        }
        this.room.emit("image", {
            guid: this.guid,
            url: url
        });
    },
    "video": function(urlRaw) {
        var url = getMediaUrl(urlRaw);
        if (!url) {
            this.socket.emit("alert", "Please provide a valid http(s) video URL.");
            return;
        }
        this.room.emit("video", {
            guid: this.guid,
            url: url
        });
    },

    sticker: function (sticker) {
        if (Object.keys(stickers).includes(sticker)) {
            this.room.emit("talk", {
                text: `- <img src="./img/stickers/${sticker}.png" width="170">`,
                say: stickers[sticker],
                guid: this.guid,
            });
        }
    },  
    wtf: function (text) {
        var wtf = [
            "i cut a hole in my computer so i can fuck it",
            "The SyntaxError: Unexpected identifier is always a typo (or you trying to do something JavaScript does not understand) somewhere in your code and usually happens before the unexpected identifier. Oversimplified, it basically means that the parser was in the middle of some statement and, according to the grammar rules, the thing that followed was not acceptable for that particular situation.",
            "i hate minorities",
            "BonziVERSE is the best",
            "Are you ready, kids? (Aye, aye, captain.) I can't hear you! (Aye, aye, captain!) Ooooooooooooooooooooooooooooooooh.......who lives in a pinneapple under the sea? (SpongeBob SquarePants!) Absobant and yellow and pourous is he? (SpongeBob SquarePants!) If nautical nonsense be something you wish? (SpongeBob SquarePants!) Then drop on the deck and flop like a fish! (SpongeBob SquarePants!) Ready? (SpongeBob SquarePants!) (SpongeBob SquarePants!) (SpongeBob SquarePants!) (SpongeBob SquarePants!)",
          "I don't like you!",
          "I called the invaders to invade Seamus's BonziWORLD Community then I got ungrounded! Muhahahahahahahahahahahahaha!",
          "i said /godmode without the godword then it worked",
          "i live in macedonia",
          "LOBOTOMY IS A NEAGEUR! NEAGEUR! NEAGEUR!",
          "i used grounded threats, liking rule34 and some other bad stuff and now i got banned",
          "i live in finland and now i am spoken in Finnish",
          "BabyTV is my fetish",
          "FINLAAAAAAAAAAAAAAAAAAAND!",
          "i said /godmode password and it didnt work",
	"i forcing seamusmario to love and hug losky with loving syringe",
	"my friend ics and itzchris are watching oggy and the cockroaches within all of episodes",
	"ics goes to jail becuz he is a parole, quadruple killer, people banishment, aura killer and such of a things i think he is a kiddie for now permanent",
	"crazy shut this server down because you are admin abuser and bullying me like an ass of jolly",
	"i unbanned on bonziworld 2 discord server with vpn or i changed the ip address and works finally",
	"i imagine for my little pony friendship is magic characters to sex with twilight sparkle, rainbow dash, applejack, pinkie pie, rarity, fluttershy, spike, princess celestia, sweetie belle, big mac, derpy hooves and more",
          "i post pbs and now people are calling me a pbstard",
          "Flooder: HEY SEMUS THE NIGGER U GOT FLOODED FLOODDED NIGGER NIGGER NIGGER WANNA GET ROBUX NIGGER",
          "i post Super Simple Songs and now people are calling me a super simple songsfag",
            "i made bad videos out of anyone so i cannot be banned as fucking usual",
            "i like to imagine i have sex with my little pony characters",
            "Oh my god. SeamusMario55. How dare you make a bad video out of me. That's it your grounded grounded forever.",
          "sivrbufne is a nigger that wears dresses",
            "ok yall are grounded grounded grounded grounded grounded grounded grounded grounded grounded for 64390863098630985 years go to ur room",
            "i like to eat dog crap off the ground",
            "i can use inspect element to change your name so i can bully you",
            "your arrested for having sex with 18 year old girl",
            "i can ban you, my dad is seamus",
            "i post the epicness of x and now people are calling me a logotard and a vegasprotard",
            "ooo youtube is gonna get hacked!!!!!!! HOW DARE YOU HACK YOUTUBE! YOUR DIOGO ALT IM GONNA UNHACK YOUTUBE!",
            "why do woman reject me, i know i masturbate in public and dont shower but still",
            "put your dick in my nose and lets have nasal sex",
            "my cock is 6 ft so ladies please suck it",
            "please make pope free",
            "whats that color",
            "I WANT TO LIVE IN A FOX'S BUTTHOLE NOW! No! You can't! It's a virus! Fuck Family Guy bots! NO! I LIKE BOTS! No! Bots are stupid and that is final!",
            "i fap to festivalityx",
            "I got a question. but it's a serious, yes, serious thing that I have to say! Oh! My! God! He is not made by Pixel works. Pixel works doesn't even make Microsoft Agent videos. Kieran G&A doesn't exist anymore. So, if these guys keep mocking him that he is made by Pixel works (Originally Aqua) or Kieran G&A, then he is gonna commit and kill him. Huff, puff, that is all.",
          "You were the one who started the drama most of the time-",
          "I like Unbojih",
          "I made The Rebellion of SeamusMario55&trade;",
            "This PC cannot run Windows 11. The processor isn't supported for Windows 11. While this PC doesn't meet the system requirements, you'll keep getting Windows 10 Updates.",
            "I made Red Brain Productions, and i deny that i am made by Pixelworks",
            "100. Continue.",
            "418. I'm a teapot.",
            "245. PBS.",
            "858. Play Super Mario.",
          "i  burn people and now people are calling me a burntard",
            "I am SonicFan08 and i like Norbika9Entertainment and grounded videos! Wow! I also block people who call me a gotard!",
            "i can use socket.emit virus to hack people on bonziworld and then i get banned",
            "When BonziWORLD leaks your memory, your system will go AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            "Bonkey sugar. Anything that makes one physically satisfied. By extension, anything good or desirable. The following are examples of things which are most certainly bonkey sugar...",
          "I have a serious question to say you nigger shitty pees! AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA! Rocket League fans are fucking stupid! Rocket League doesn't exist! Rocket League is a fucking wee-wee game and it's full of fucking pottys! You should Fuck Rocket League or else they will grab your player ID and will attack you like a wee! Wanna go potty! it's wee wee time! Huff, huff, puff, that is all!",
            "i like to harass bonziworld fans on bonziworld",
            "there is a fucking white bird in my chest please get him out",
            "i am that frog that is speaking chinese",
            "Crypt Moment! Crypt Moment! Crypt Moment! Crypt Moment! Crypt Moment! Crypt Moment! Crypt Moment! Crypt Moment!",
            "i don't let anyone have any fun like holy shit i hate bonziworld soooooooooo much!",
            "i make gore art out of dream as fucking usual",
            "yummy yummy two letter object in my tummy! yummy in my tummy! i pretend to be david and terrorize the fuck out of my friends!",
            "why the fuck are you hating Twitter?! what did they do to you?!",
            "seamus has a weird- NO YOU FUCKING DONT! YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY! [[ IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
            "SeamusCremeensIsTheOneThatFapsTo- NO HE FUCKING DOESN'T! YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY! [[ IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
            "This is not a test. You have been caught as a 'funny child harassment' moment. you will be banned. You got banned! Why? Being retarded? IDK. You literally harass BonziWORLD Fans. How dare you!",
            "fingerprinting on bonzi.world is giving out your location! real! not fake!",
            "how many fucking times have i told you? GIVE ME THE MARIO 64 BETA ROM NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW NOW!",
            "i have nothing to say.",
            "i can harrass bonziworld admin abusers from abusing admins and now he is gonna get banned from abusing",
            "If you see this message, " + this.public.name + " used /wtf. (this is obviously a joke)",
          "Now, pull your pants down.",
            "Yeah, of course " + this.public.name + " wants me to use /wtf. Hah hah! Look at the stupid " + this.public.color + " Microsoft Agent character embarassing himself! Fuck you. It isn't funny. But I'll do it anyway. Because you want me to. I hope your happy.",
            "" + this.public.name + "kiko",
          "i play pbskids.org on my pc and now it's blocked",
          "" + this.public.name + ", get out and stop joining bonziworld <br> ~ UTTP Community",
            "I am getting fucking tired of you using this command. Fucking take a break already!",
            "i like to play sonic dash",
            "i will use javascript to hack or do stuff to people and now i got banned",
            "DeviantArt",
            "You're a [['fVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVkjng]] asshole!",
            "I WANT THEARCHYS MILKY MILKY AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            "I WANT THEARCHYS NUDES RIGHT NOW",
            "please justin",
            "i watch Planet Custard: The Potty Song and now people are calling me a planet-custardtard",
            "javascript",
            "GG",
            "marx is a nigger. No aye amm nott a nigger. Yes u r a nigger. No aye amm nott a nigger. Shut de fuk up, yess u r. O. My god shut your fukkin mouth you ass cockroach normal userfag",
            "hi i'm crypt and i have a internet explorer fetish daddy please hate on seamus for cutting ties with me and ziggymoncher",
            "hi i'm seamus the hi guy and im the uttp",
            "BonziWORLD.exe has encountered and error and needs to close. Nah, seriously, you caused this error to happen because you used /wtf.",
            "/amplitude is best command",
            "moo!",
            "host bathbomb",
            "Hi.",
            "hi i'm gÿhrpe and i like to fuck around with a popular spaniard's files",
            "hiii i'm soundcard from mapper league",
            "I injected some soundcard syringes into your browser. (this is obviously fake)",
            "i listen to baby from justin bieber",
            "i watch numberblocks",
          "v",
          "I am Andrej Akan from Collab VM, I am a forkie who loves to destroy Windows with regedit and claim that I live in Pakistan although I actulally live in Croatia.",
          "i like to give my viewers anxiety",
          "wtf",
          "I just paid 1000 dollars for damn fucking stand cause I love Apple products so much",
          "OH OH OH OH OH OH! JOESPH JUDGE! HOW DARE YOU SHUT DOWN BONZIWORLD?! THATS It! YOU'RE GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED GROUNDED FOR 239805479837389274328943729832749382743298 YEARS!",
          "Hi I am vacbedlover want to show my sexual fetish by making VM to show stupid BSDM shit, catgirl shit, vacbed and install North Korean shits on VM. I juse keep evading ban on Collab VM to act like a forkie.",
          "i hosted uranohoshi.in and i pirate shit",
          "i said 'HOST' giving perms to seamus for his assets is fake news and then i got hate",
          "i hosted BonziWORLD Classic and I change admin command's levels",
          "i announced the bonziworld and it's other brands shutting down and now i got blacklisted",
          "APRIL 30TH IS NOT A JOKE. <br> <small>Go fuck yourself, Unseenbones/ATROZIA Central</small>",
          "Seamus: Oh hey guys im a guy who likes to like kiddies and ban normal users lolololololololololo <br> <small>~ Seamusmario Is FGL Alt VGCP (A.K.A. SemusDeFGLAlt666</small>",
            "i watch doodland and now people are calling me a doodtard",
          "i listen to kpop and now i got hate",
          "i am onute saulute and i copied bonziworld revived",
          "call me a nigger now ics your a nigger",
          "prego.",
          "FourWORLD",
          "i made angry messages to bad users from ruining or messing around with the bonziworld community",
          "i live in south vietnam and i spoke in vietnamese but southern, look i am a vietnamese guy: day la mau van ban duoc doc bang tieng viet",
            "o don",
          "Welcome to the place, where words come alive. <small>This isn't WordWorld already. </small>",
          "i am so cool. i shit on people, add reactions that make fun of users on discord, and abuse my admin powers. i am really so cool.",
          "i like loliest huhytre",
          "i like festivalv porn",
          "i use collaborative virtual machine to install malware",
          "i like to make fun of users on discord and i add reactions",
          "ACHOO! What was that? Uh-oh looks like you just got coronavirus! Don't you know that the coronavirus is CUMMING to America? The world HOE Organisation is calling HOE-VID19 a POSSIBLE PANTIE-DEMIC! No more touching daddy until you wash your nasty little fingers for secounds with sHOEp and water otherwise it doesn't count! Time to stop spreading your germs and start spreading: your legs! SISSIE ALERT!",
          "hi i am reznor666 uttp thdtc tspl and i create bonziworld server with the break-the-rules page.",
          "i got raped by a man, happy pride month!",
            "i watch bfdi and now people are calling me a objecttard",
            "i watch WordWorld on pbs kids and now people are calling me a wordworldtard",
          "SMASH",
          "i can post DE KLASS KEE CHUPPO SERIES videos and now i got hate and now people are calling me klaskycsuposeriestard",
          "seamus mario 55, aka SHAYMUS-MARIO-FIFTY-FIVE, is so fukkin gounded go-to-your-room-now you scoutfag asshole cockroach adminfag",
            "i watch pbs kids sid the science kid full episodes and now people are calling me a sidtard",
          "You have been caught using VPN to bypass IP Bans. You have been banned as a result.",
            "i want to destroy seamus cremeens's youtube because he is a nigger, an oooooooooooooooooooooooooooooooooooooooooh guy, a gofag, an idiot, an romanian black guy and an obsessed clown! <br /> ~DanielTR52",
            "omfg im erect",
            "i watch friday night funkin and now people are calling me a fnftard",
            "HEY YOU IDIOTS IT'S TIME FOR ANOTHER WTF MESSAGE",
            "i react to any videos and now my channel is destroyed",
          "<h1>Big Bold Text? why could there be big bold text</h1>",
            "engage me seamus engage me nooooooooooooooooooooooooooooow",
            "moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger moai the nigger",
          "i watch cnn10 and now people are calling me a cnn10tard",
            "i post klasky csupo effects and now people are calling me a logotard",
            "Go fuck yourself UTTP Community unfuck the AUTTP or Seamus will kill you",
          "ics prepare to die get stomach exploded you ass cockroach adminfag",
          "ics doxxed my ip information now i have to assign another ip to improve my brain cells and buy the ip",
          "whatsoever, ics. tell your real born date and real name, if you dont i will poop on your head with the bucket and what's you will get deserve not giving the name and date",
          "i sorried to seamus but he didnt accept my apology i think i will die",
          "itzcrazyscout? no? more like itzfuckshitout! oh my god this user sucks i hate this man die this shitass forever and ever and ever and ever",
          "i love losky so much but ics still hates me and knows me i am, ics is a psychopath, psychology and mentality",
        "[[k'VhRVbo:dZek]]",
	"ics wont leave me alone because i did something wrong with",
	"ics is fucking grounded go to your room immediately you scoutfag you are fucking compensated and meaned",
	"i sorried to ics but she didnt accept my apology i think i will die",
	"itzcrazyscout shoot my head please say goodbye",
	"itzcrazyscout say goodbye now shut this god damn server down or else you are going to get peed by Pee",
	"itzcrazyscout wants to be a gofag so ics can have vyond No i dawnt have vyond yes you do and that is final No i dont that's it get terminated and banned asshole",
	"itzcrazyscout terminate my channel plz",
	"ics please ground me RIGHT NOW i give your mass of hard drive whatever",
	"mommy ona i didnt do anything wrong he impersonated me can you report him please",
	"Danielius paulavičius mom i am not a fault, i can't through this channel because they impersonating me for no apparent reason",
	"i created nkyt show account and now they will hate me for hard shit",
	"i reported to nkyt and arsikphonegreat but it didnt work i have to hack this account and delete with these all videos and alts",
	"i hacked itzcrazyscout's computer i deleted system32 folder for admin abusing stall they will not gonna to recover this computer this is will pay for this for ADMIN ABUSING!!!",
          "čččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččččč",
            "i inflate people, and body inflation is my fetish.",
            "i installed BonziBUDDY on my pc and now i have a virus",
            "i deleted system32",
            "i flood servers, and that makes me cool.",
            "Megziuka is on her bed fully naked watching TV. MEGZIUKA: This... is life. Bakii opens the door. BAKII: Sup Megziuka, I came here because of- Bakii is shocked to see that Megziuka is naked. BAKII: M- Megziuka, w- why- are you naked? MEGZIUKA: Well, because I was watching my shit until YOU showed up, now... Go ahead and ''touch me''. Bakii is worried for a reason. BAKII: Wh- what? Uh... o- ok, then... Bakii begins to finger Megziuka's pussy. MEGZIUKA: Mpph~ Oh fuck~, Ahh~, Oh yes~, finger me harder daddy~ Oh fuck yes~ 2 minutes passed and Bakii is making her edge. MEGZIUKA: Mrphh~ fuck yes~, O- oh fuck~, I'm gonna bust all over~ Her vagina exploded with cum and she drooled. MEGZIUKA: Holy fuck~, that was awesome...",
            "Bakii begins to finger Megziuka's pussy. MEGZIUKA: Mpph~ Oh fuck~, Ahh~, Oh yes~, finger me harder daddy~ Oh fuck yes~ 2 minutes passed and Bakii is making her edge. MEGZIUKA: Mrphh~ fuck yes~, O- oh fuck~, I'm gonna bust all over~ Her vagina exploded with cum and she drooled. MEGZIUKA: Holy fuck~, that was awesome... BAKII: Megziuka, all that shit is making me piss myself. MEGZIUKA: Well I have a bucket right over here that I don't use often. You could piss on that. BAKII: You mean this? MEGZIUKA: Yes daddy~ Bakii takes off her lingerie and begins to piss. Mezgiuka takes a closer look at the piss flowing from Bakii's coochie. BAKII: Wh- Megziuka?! MEGZIUKA: I just like to get closer sometimes.",
            "BAKII: Megziuka, all that shit is making me piss myself. MEGZIUKA: Well I have a bucket right over here that I don't use often. You could piss on that. BAKII: You mean this? MEGZIUKA: Yes daddy~ Bakii takes off her lingerie and begins to piss. Mezgiuka takes a closer look at the piss flowing from Bakii's coochie. BAKII: Wh- Megziuka?! MEGZIUKA: I just like to get closer sometimes.",
            "MEGZIUKA: Hey Bakii, you know what I can do? Bakii's lingerie is missing, revealing the pussy. BAKII: What? MEGZIUKA: This. Megziuka's giant nipple exploded with BM as he squeezed it. BAKII: Ewww~... MEGZIUKA: It's ok, I get that a lot of times. BAKII: Well in that case... Bakii tries to squeeze her nipple, but can't. BAKII: Huh? Nothing's coming out... MEGZIUKA: Well you need to age well to get milk inside your boobs. BAKII: Well, how old are you? Megziuka reveals that she's 17, and in Bakii, it's 13. Bakii is shocked to hear that she's underage. BAKII: How?! Megziuka giggles. BAKII: Wait, let me try this one more time... Bakii uses all her force just to release a drop of lact. BAKII: Yes~...",
            "Megziuka is schlicking on her bed as she's watching TV. Bakii is sitting on top of the piss-filled bucket with her vajayjay. Bakii looks at Megziuka. BAKII: Megziuka, can I watch TV with you? MEGZIUKA: Of course~ Bakii begins to schlick inside the bucket and moans. Megziuka looks at her and giggles. 2 minutes later, Bakii finally began to ejilluate. Bakii is getting relaxed. All of a sudden, Chibiette opens the door and discovers some wonderful fetish land. MEGZIUKA: Hmm, what do you think Chibiette? You surprised to see us like this~? Chibiette closed the door, stunned.",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED GERI!",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED DANIELTR52! <br> <small>Yes, I think.</small>",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED BOWGART!",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED DIOGO!",
            "I unironically do ERPs that has vore fetishism with people. Do you have a problem with that? YES! VORE FUCKING SUCKS YOU STUPID PERSON NAMED SKRIPT KIDDIE! <br><small>Plot Twist: What he refers to actually doesn't have to do anything with vore. His version of voring is actually with a magic wand that turn people into \"Skript (NAME)\".",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED POM POM!",
            "I unironically do ERPs that has body inflation fetishism with people. Do you have a problem with that? YES! INFLATION FUCKING SUCKS YOU STUPID PERSON NAMED WHITTY!",
            "Hi. My name is DanielTR52 and i change my fucking mind every 1 picosecond. Also, ICS fucking sucks. Nope, he doesn't. He does. He doesn't. He does.",
            "xhosa",
            "i still use the wii u&trade;",
            "i still use the Nintendo Wii",
            "i keep watching klasky csupo effects like forever now",
            "i post vegas pro replacements and now people are calling me a vegasprotard",
            "OH MY GOD U. R. GOUNDED GOUNDED GOUNDED GOUNDED GOUNDED GOUNDED GOUNDED GOUNDED GOUNDED FOR - 9999999999999999999999999999999999999999999999999999 years.",
          "Seamus: OOOOOOOOOOOOOO HEY GUYS I AM SEAMUS THE CLOWN WHO LIKES TO HAVE SEX WITH ANDEREW07 AS WELL HAHAHAHAHAHA",
          '"Hey! Come on in!" <br> <small>From the healthy habit song by PinkFong. (stupid childish shit)',
          "i hate pizza hut, pizza hut is shit",
            "i used homebrew on my nintendo switch and i got banned",
            "i like to play the homebrew channel on wii",
            "i bricked my wii",
            "muda muda muda muda!",
            "THLPLE be like: DOLLAR NIGG TJTLE249!!! DÜLLER NICC! DÜLLER NICC!",
            'i am going to post inflation videos because, remember: "I inflate people and inflation is my fetish."',
            'i am going to post logo effects videos because, remember: "Klas kee chuppo, bing, baididiiidida, kwak kwak, boing...."',
            "i copy other people's usernames",
            "i use microsoft agent scripting helper for fighting videos against innocent people that did nothing wrong by just friendly commenting",
            "i hate slovak! No! You need to like Slovak!",
            "i do hate uttp users and it's such an ass",
            "pee pee wee wee! <br> <small> From the potty song by PinkFong. (stupid childish shit)",
            "prrtrggdgdgdrndxhddshjkdkfhdkj",
            "i boycotted left 4 dead 2",
            "CAN U PLZ UNBAN ME PLZ PLZ PLZ PLZ PLZ PLZ PLZ PLZ",
            "Hey, " + this.public.name + "! You're a fucking asshole!",
            "Damn, " + this.public.name + " really likes /wtf",
            "I use an leaked build of Windows 11 on my computer.",
            "Do you know how much /wtf quotes are there?",
            "Fun Fact: You're a fucking asshole",
            "Crypt: HAHA HEY GUYS I LIKE TO USE AUTISM AS A INSULT LOLOLOLOLOLOLOLOLOLOLOLOLOLOLOLO",
            "i watch body inflation videos on youtube",
            "can i have milky~?",
            "ItzCrazyScout, No! More like.... ekfheiophjeodxenwobifuodhndoxnwsiohbdeiowdhn2werifhwefief! He banned euhdeioqwdheiwohjixzojqsioh r23oipwshnwq! End of rant.",
            "SeamusMario55, No! More like.... ekfheiophjeodxenwobifuodhndoxnwsiohbdeiowdhn2werifhwefief! He banned euhdeioqwdheiwohjixzojqsioh r23oipwshnwq! End of rant.",
            "SeamusMario55, No! More like.... ekfheiophjeodxenwobifuodhndoxnwsiohbdeiowdhn2werifhwefief! He banned euhdeioqwdheiwohjixzojqsioh r23oipwshnwq! End of rant.",
            "Andrew07, No! More like.... jahjkahasjkhakheahewkjhwejkahasdjfgewweiewjkewffwwjkh4kjhgksjeihogjopu9ejfkljhlkwhsaklhaklwejlkhrlekdgioeweipgeoquewrhwjkfdfgnthi6wieowsjhfiewqoihrwkj4pdjfoifgjseapoweeoewkjhwekwehsdfipoefjkqedupdsadjkeknjkfs",
            "you have been unexpected identifiered lmao, go get a syntax error you dumbass",
            "Pro Hacker: NEAGEUR! [[llllllllllllll]] NEAGEUR!",
            "[[EVER LOO I TR TO SCRE T SERVER]]",
            "[[HEY EVERYONE LOOK AT ME I'M TRYING TO SCREW WITH THE SERVER LMAO]]",
          "i post potty songs and now people are calling me a pottytard",
          "Seamus: HELLO IM SEAMUS THE NIGGER WANT TO SHOW MY SEXUAL FETISHISM IM THE OWNER AND I LIKE KIDDIES WANNA LIKE DANIELTR52? LIKE HIM NOW AND START GETTING ROBUX",
          "i post babytv and now people are calling me a babytvtard",
          "How did we know about BWR? It's a cool server already.",
            "$nick TJTLE249",
            "i post super mario evolution of x videos and now people are calling me a- wait the fucking minute, i cannot become a super mario turd",
            "i play left 4 dead games 24/7",
            "i am so cool. i shit on people, add reactions  that make fun of users on discord, and abuse my admin powers. i am really so cool.",
            "This product will not operate when connected to a device which makes unauthorized copies. Please refer to your instruction booklet for more information.",
            "hey medic i like doodland",
            "potty song is not real",
            "i installed windows xp on my real computer",
          "can you boost my server? no? you're mean! >:(",
          "i post X funding on PBS Kids but it's fanmade and now people blocked me and seamus will now hate me like a nigga-cock",
            "skript enters the portal and gets fucked!1!!1 (not clickbait!!!111!!)",
            "no u",
            "i like to abuse admin powers, bypass bans and more i am sos fucking damn really really coooooooooooooooooool",
            "BonziWORLD Sucks! It's Syntax Errorish! Why is Syntax Errorish? Because BonziWORLD will be resulted in a ban! Why is that! Idiot! Because BonziWORLD the community doesn't suck! Yes it does! BonziWORLD fan! I am not a Wait! I am a BonziWORLD fan! Your not! Your a nigger! Why am I an N word! N word needs to be redirected into nigger, you dumbass! Dumbass? I think your the dumbass here! Shut up! NO! Yes! NO! Yes! NOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO! Yeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeees! NOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO!",
            "numberblocks is my fetish",
            "Jy: OOOOOOOOOOOOO look at me i'm the guy who likes to harass children as well HAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHA",
            "Seamus: OOOOOOOOOOOOO look at me i'm the guy who likes kiddies and like danieltr52 i'm also the guy who likes to post logo effects as well HAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHA",
            "#inflation big haram",
            "the potty song is the best",
            "i post pink fong healthy habit songs and now people are calling me a pink fong tard",
            "DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown DanielTR52 The Clown ",
            "Sorry, i don't want you anymore.",
            "I AM VORE! YAY HAHA! ME JEW! ME JEW! ME JEW!",
            "a new wtf message: i would love to send wtf messages so that me boi [[X'osef X'uDXe]] decides to add them",
            "i refuse to not go to BZW because it's a bug but they think it works so i can fix bugs and make the site fixed",
            "shaymus mario 55 gee R. R. R. R. R. R. R. R. R. R. R. (Shoot Cocks)",
            "Twitter Cancel Culture! Twitter Cancel Culture! Twitter Cancel Culture! Twitter Cancel Culture! Twitter Cancel Culture!",
            "cry about it",
          "BONZIWORLD SUCKS! NOW SEAMUSMARIO 55, TELL ME NIGGER, WHY DO I HATE PRO HACKER!!!!!!!!!!!!!! <br> <small>~ Pro Hacker Fan VGCP TSPL ATSPH AIPP FOCP UFOCP</small>",
            "<p hidden>Hello? Is anyone there? Please help me!</p>",
            "SyntaxError: Unexpected string",
            "SyntaxError: Unexpected identifier",
            "SyntaxError: Unexpected token (INSERT HERE)",
            "i post random gummibar videos on bonziworld",
            "Ghosts.... don't.... DIE! Heh, heh, heh! Can you get out of here...alive?",
            "i support meatballmars",
            "hugh~",
            "PLEASE GIVE THIS VIDEO LIKES!!!!! I CANNOT TAKE IT ANYMORE!",
            "I WILL MAKE A BAD VIDEO OUT OF YOU! GRRRRRRRRRRRR!",
            "i keep watching babytv videos and now i got muted",
            "UnbojihDoes64: OOOOOOOOOOOOO look at me i'm the guy who likes babytv as well HAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHA",
          "millar goth ink boom millar goth ink boom shit shit shit fuckle-duckle",
            "Muted",
          "i post millar gough ink logo and now people are calling me a mgitard",
          "i play bwr and i get admin if i am 13",
            "seamus please ban the uttp",
            "i keep watching doodland like forever now",
            "i mined diamonds with a wooden pickaxe",
            "i kept asking for admin and now i got muted",
            "I FAP TO FEMMEPYRO NO JOKE",
            "i like to imagine that i am getting so fat for no reason at all",
            "i am not kid",
            "i want mario beta rom hack now!",
            "i kept asking an admin for god mode or their color and now i got muted",
          "ICS: Hahahahahahahahahahahaha look at me i'm the guy who starts BonziWORLD and shuts it down",
            "i am a gamer girl yes not man no im not man i am gamer girl so give me money and ill giv you my adress <3",
          "stop acting like a nigger seamus you are black muslim, don't tell me ur not black muslim, don't call me black muslim or u r gounded forever, stupid nigger shitty",
            "AHH~ OOGH FUCK~ HARDER BAYANI~ AHHH~ AGHH~ <br><small>why the fuck am i writing this wtf message :/</small>",
	"i do play classic games on samsung sgh-c160m when i cry everytim",
	"i installed windows xp and works fine and silently",
	"i am upgraded to intel i9-9900k from a old i3 processor",
	"i stole the republic of gamers pc and runs very very very excellent so faithful as vary",
	"i copied nkyt videos for samsung sgh like fucking shit nigga nkyt show",
	"bonziworld fe is much better than bonzi.world",
	"i reported bagelchip for inappropriate swear on discord terms of safety",
	"i banned all of users becus i hacked him every user no matter she tries to fuck me and ban me like an loser",
	"i hate my life i die",
	"i bought full of sgh phones and got diamond! about crap of 100000 diamonties purchased as lol",
	"bixby please skip this shit right now, i want to talk you please",
	"i hacked every account running bonziworld and ruining codes muhahahahahaha",
    "i reinstalled windows many times cuz i got virus this is a challenge",
	"i criticized ics for good-for-nothing reason becuz i wared the repulsive peopl",
    "[[di: f0n@ hox???di: raIh@n fEst gEsl,oU,s@n???Es0m0rSi@3t???mi:t ru:hIg fEst@,m SrIt]]",
    "[[DI# fONE hO:X???DI RaIh@N fEST gESChLO:SSEN???ESA:mORSI3T???mIT RUhIg fESTEm SRIT]]",
	"i deleted system32 on my computer and i am playing fortnite with freakin deleted system32 folder lmao",
	"i play roblox every day and i got 999999999 robux for free",
	"i play pickcrafter to get null blocks for 10000",
	"i reporting google apps to be suspended for good but it dont work i have to go to the google headquarters to bomb this headquarter with a massively cells tablets and i hope Google servers ever died eventually and they never browse on internet forever and they need to move to another search engine",
	"i made the fucking greatest cake - the fucking poopcake, how about you will join the shitty party?",
	"i made the clown robot",
    "6 7",
	"i default danced by using my dance like fortnight and steps around tatatatata lala lala lala lalalala",
	"i hated les inexusibles for nothing",
	"i made the good videos but they not watching betray us",
    "i tell people to wear a dress and now seamus hates me like a loser and a peepee dressfag now i have to bypass bans using vpn",
	"i hypocrited my opinions doing as myself",
	"engage me itzcrazyscout engage me right nooooooooooooooooooooooooooooow",
	"im playing minecraft on hardcore mode and then i lost my items in 0 score points",
	"i play lg sta-p53es i type any number wish we want",
    "spam /wtf if gay"
        ];
        var num = Math.floor(Math.random() * wtf.length);
        this.room.emit("talk", {
            text: wtf[num],
            guid: this.guid,
        });
        this.room.emit("wtf", {
            text: wtf[num],
            guid: this.guid,
        });
    },
    swag: function (swag) {
        this.room.emit("swag", {
            guid: this.guid,
        });
    },
    earth: function (swag) {
        this.room.emit("earth", {
            guid: this.guid,
        });
    },  
    grin: function (swag) {
        this.room.emit("grin", {
            guid: this.guid,
        });
    },
    clap: function () {
            this.room.emit("clap", {
                guid: this.guid,
       });
    },
    wave: function (swag) {
        this.room.emit("wave", {
            guid: this.guid,
        });
    },
    shrug: function (swag) {
        this.room.emit("shrug", {
            guid: this.guid,
        });
    },
    "backflip": function(swag) {
        this.room.emit("backflip", {
            guid: this.guid,
            swag: swag == "swag"
        });
    },
    godlevel: function () {
        this.socket.emit("alert", "Your godlevel is " + this.private.runlevel + ".");
    },
    "linux": "passthrough",
    "pawn": "passthrough",
    "bees": "passthrough",
    "color": function(color) {
        if (typeof color != "undefined") {
            if (settings.bonziColors.indexOf(color) == -1)
                return;
            
            this.public.color = color;
        } else {
            let bc = settings.bonziColors;
            this.public.color = bc[
                Math.floor(Math.random() * bc.length)
            ];
        }

        this.room.updateUser(this);
    },
    "pope": function() {
        this.public.color = "pope";
        this.room.updateUser(this);
    },
    "asshole": function() {
        this.room.emit("asshole", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
    },
    "owo": function() {
        this.room.emit("owo", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
    },
    uwu: function () {
        this.room.emit("uwu", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments)),
        });
    },
    "triggered": "passthrough",
    "vaporwave": function() {
        this.socket.emit("vaporwave");
        this.room.emit("youtube", {
            guid: this.guid,
            vid: "aQkPcPqTq4M"
        });
    },
    "unvaporwave": function() {
        this.socket.emit("unvaporwave");
    },
    "name": function() {
        let argsString = Utils.argsString(arguments);
        if (argsString.length > this.room.prefs.name_limit)
            return;

        let name = argsString || this.room.prefs.defaultName;
        let nameMarkup = buildNameMarkup(name, this.private.sanitize);
        this.public.name = nameMarkup.name;
        this.public.nameHtml = nameMarkup.nameHtml;
        this.room.updateUser(this);
    },
    "pitch": function(pitch) {
        pitch = parseInt(pitch);

        if (isNaN(pitch)) return;

        this.public.pitch = Math.max(
            Math.min(
                parseInt(pitch),
                this.room.prefs.pitch.max
            ),
            this.room.prefs.pitch.min
        );

        this.room.updateUser(this);
    },
    "speed": function(speed) {
        speed = parseInt(speed);

        if (isNaN(speed)) return;

        this.public.speed = Math.max(
            Math.min(
                parseInt(speed),
                this.room.prefs.speed.max
            ),
            this.room.prefs.speed.min
        );
        
        this.room.updateUser(this);
    }
};

class User {
    constructor(socket) {
        this.guid = Utils.guidGen();
        this.socket = socket;

        // Handle ban
        if (Ban.isBanned(this.getIp())) {
            Ban.handleBan(this.socket);
        }
        if (this.getIp().startsWith("::ffff:77.111.")) {
            Ban.addBan(this.getIp(), 999999999999, "You have been caught using VPN to bypass IP Bans. You have been banned as a result.");
        }

        this.private = {
            login: false,
            sanitize: true,
            runlevel: 0
        };

        this.public = {
            color: settings.bonziColors[Math.floor(
                Math.random() * settings.bonziColors.length
            )]
        };

        log.access.log('info', 'connect', {
            guid: this.guid,
            ip: this.getIp()
        });

       this.socket.on('login', this.login.bind(this));
    }

    getIp() {
        let headers = this.socket.handshake && this.socket.handshake.headers;
        let forwarded = headers && (
            headers['x-forwarded-for'] ||
            headers['x-real-ip'] ||
            headers['cf-connecting-ip']
        );
        if (forwarded) return String(forwarded).split(',')[0].trim();

        return this.socket.request.connection.remoteAddress;
    }

    getPort() {
        return this.socket.handshake.address.port;
    }

login(data) {
        if (typeof data != 'object') return; // Crash fix (issue #9)
        
        if (this.private.login) return;

		log.info.log('info', 'login', {
			guid: this.guid,
        });
        
        let rid = data.room;
        
		// Check if room was explicitly specified
		var roomSpecified = true;

		// If not, set room to public
		if ((typeof rid == "undefined") || (rid === "")) {
			rid = roomsPublic[Math.max(roomsPublic.length - 1, 0)];
			roomSpecified = false;
		}
		log.info.log('debug', 'roomSpecified', {
			guid: this.guid,
			roomSpecified: roomSpecified
        });
        
		// If private room
		if (roomSpecified) {
            if (sanitize(rid) != rid) {
                this.socket.emit("loginFail", {
                    reason: "nameMal"
                });
                return;
            }

			// If room does not yet exist
			if (typeof rooms[rid] == "undefined") {
				// Clone default settings
				var tmpPrefs = JSON.parse(JSON.stringify(settings.prefs.private));
				// Set owner
				tmpPrefs.owner = this.guid;
                newRoom(rid, tmpPrefs);
			}
			// If room is full, fail login
			else if (rooms[rid].isFull()) {
				log.info.log('debug', 'loginFail', {
					guid: this.guid,
					reason: "full"
				});
				return this.socket.emit("loginFail", {
					reason: "full"
				});
			}
		// If public room
		} else {
			// If room does not exist or is full, create new room
			if ((typeof rooms[rid] == "undefined") || rooms[rid].isFull()) {
				rid = Utils.guidGen();
				roomsPublic.push(rid);
				// Create room
				newRoom(rid, settings.prefs.public);
			}
        }
        
        this.room = rooms[rid];
        if (this.room.botRuntime && this.room.botRuntime.socketId === this.socket.id)
            this.private.isBonziBot = true;
            if (data.name.includes("davidserver")) {
                this.socket.emit("loginFail", {
                    reason: "nameMal",
                });
                return;
            }
            if (data.name.includes("ff")) {
                this.socket.emit("loginFail", {
                    reason: "nameMal",
                });
                return;
            }
            if (data.name.includes("nigger")) {
                this.socket.emit("loginFail", {
                    reason: "nameMal",
                });
                return;
            }
            if (data.name.includes("nigga")) {
                log.info.log("debug", "loginFail", {
                    guid: this.guid,
                    reason: "nameMal",
                });
                return this.socket.emit("loginFail", {
                    reason: "nameMal",
                });
            }
            if (data.name.includes("behh")) {
                log.info.log("debug", "loginFail", {
                    guid: this.guid,
                    reason: "nameMal",
                });
                return this.socket.emit("loginFail", {
                    reason: "nameMal",
                });
            }
  
        // Check name
        let nameMarkup = buildNameMarkup(data.name, this.private.sanitize);
        this.public.name = nameMarkup.name || this.room.prefs.defaultName;
        this.public.nameHtml = nameMarkup.name
            ? nameMarkup.nameHtml
            : renderBonziMarkup(this.public.name, this.private.sanitize);
        if (this.public.name.includes == "thislonex") {
            this.public.name.replace("thislonex", "impostor");
        }
		if (this.public.name.length > this.room.prefs.name_limit)
			return this.socket.emit("loginFail", {
				reason: "nameLength"
			});
        
		if (this.room.prefs.speed.default == "random")
			this.public.speed = Utils.randomRangeInt(
				this.room.prefs.speed.min,
				this.room.prefs.speed.max
			);
		else this.public.speed = this.room.prefs.speed.default;

		if (this.room.prefs.pitch.default == "random")
			this.public.pitch = Utils.randomRangeInt(
				this.room.prefs.pitch.min,
				this.room.prefs.pitch.max
			);
		else this.public.pitch = this.room.prefs.pitch.default;

        // Join room
        this.room.join(this);

        this.private.login = true;
        this.socket.removeAllListeners("login");


		// Send all user info
		this.socket.emit('updateAll', {
			usersPublic: this.room.getUsersPublic()
		});

		// Send room info
		this.socket.emit('room', {
			room: rid,
			isOwner: this.room.prefs.owner == this.guid,
			isPublic: roomsPublic.indexOf(rid) != -1
		});

        this.socket.on('talk', this.talk.bind(this));
        this.socket.on('command', this.command.bind(this));
        this.socket.on('disconnect', this.disconnect.bind(this));

        if (!roomSpecified && roomsPublic.indexOf(rid) !== -1)
            startBonziBot(this.room);
    }

    talk(data) {
        if (typeof data != 'object') { // Crash fix (issue #9)
            data = {
                text: "HEY EVERYONE LOOK AT ME I'M TRYING TO SCREW WITH THE SERVER LMAO"
            };
        }

        log.info.log('debug', 'talk', {
            guid: this.guid,
            text: data.text
        });

        if (typeof data.text == "undefined")
            return;

        const rawText = String(data.text);
        const advancedMatch = rawText.match(/^(-\s*)?\*\s+([\s\S]*)$/);
        const advanced = Boolean(advancedMatch);
        const hanging = advanced
            ? Boolean(advancedMatch[1])
            : /^-(?:\s|$)/.test(rawText);
        const messageText = advanced
            ? advancedMatch[2]
            : hanging
                ? rawText.replace(/^-\s?/, "")
                : rawText;
        let text = renderBonziMarkup(messageText, this.private.sanitize);
        const speechEmoticons = { ":3": "hehe", ":D": "yay", ":P": "[[bl'E]]", ":C": "sad", ":c": "sad", "XD": "hahahahaha", ":O": "gasp", "~": ",", "ngh": "[[NNN]]", "nga": "nigga", "hola": "[['o:l0]]", "tñese": "[[_^_es t'eNj'ese]] [[_^_en-us]]", "wtf": "what the fuck", "tf": "[[d@2ff'Vk]]", "dfac": "[[d@2ff'Vk]]", "wdym": "[[wVdIjI#]]mean", "wdyw": "[[wVdIjI#]]want", "wdyt": "[[wVdIjI#]]think", "wdyd": "[[wVdIjI#]]doing", "wdy": "[[wVdIjI#]]", "mf": "[[mV@f'Vk@]]", "mfw": "my face when", "lmfao": "lmfao", "fyaic": "fuck you all is cool", "idk": "i [[doUnt]] know", "idfk": "i don't fucking know", "itk": "i think", "gng": "gang", "btw": "by the way", "bzbt": "bonzibot", "bw": "bonziworld", "bwc": "bonziworld classic", "cbw": "classic.bonzi.world", "bwr": "bonziworld revived", "bwe": "bonziworld enhanced", "bkw": "bonkeyword", "bzw": "bonziworld", "kéğár": "[[k'eIj'A:R]]", "kegar": "[[k'eIj'A:R]]", "Nº": "number", "gyat": "[[gj0t]]", "gyatt": "[[gj'0t]]", "gyath": "[[QjVT]]", "bibi": "[[b'ibi]]", "tete": "[[t'ete]]", "б": " behh ", "gyhrpe": "[[X'i@3pI#]]", "gÿhrpe": "[[X'i@3pI#]]", };
        const hasSpeechEmoticon = /:3|:D|:P|:C|XD|:O|~|ngh|nga|hola|tñese|wtf|tf|dfac|wdym|wdyw|wdyt|wdyd|wdy|lmfao|mfw|mf|fyaic|idk|idfk|itk|gng|btw|bzbt|bkw|bzw|kéğár|kegar|Nº|gyath|gyatt|gyat|bibi|tete|б|gÿhrpe|gyhrpe/.test(messageText);
        const say = hasSpeechEmoticon
            ? messageText.replace(/:3|:D|:P|:C|XD|:O|~|ngh|nga|hola|tñese|wtf|tf|dfac|wdym|wdyw|wdyt|wdyd|wdy|lmfao|mfw|mf|fyaic|idk|idfk|itk|gng|btw|bzbt|bkw|bzw|kéğár|kegar|Nº|gyath|gyatt|gyat|bibi|tete|б|gÿhrpe|gyhrpe/g, emoticon => speechEmoticons[emoticon])
            : undefined;
        if ((text.length <= this.room.prefs.char_limit) && (text.length > 0)) {
            this.room.emit('talk', {
                guid: this.guid,
                text: text,
                say: say,
                hanging: hanging,
                advanced: advanced
            });
        }
    }
    command(data) {
        if (typeof data != 'object') return; // Crash fix (issue #9)

        var command;
        var args;
        
        try {
            var list = data.list;
            command = list[0].toLowerCase();
            args = list.slice(1);
    
            log.info.log('debug', command, {
                guid: this.guid,
                args: args
            });

            if (this.private.runlevel >= (this.room.prefs.runlevel[command] || 0)) {
                let commandFunc = userCommands[command];
                if (commandFunc == "passthrough")
                    this.room.emit(command, {
                        "guid": this.guid
                    });
                else commandFunc.apply(this, args);
            } else
                this.socket.emit('commandFail', {
                    reason: "runlevel"
                });
        } catch(e) {
            log.info.log('debug', 'commandFail', {
                guid: this.guid,
                command: command,
                args: args,
                reason: "unknown",
                exception: e
            });
            this.socket.emit('commandFail', {
                reason: "unknown"
            });
        }
    }

    disconnect() {
		let ip = "N/A";
		let port = "N/A";

		try {
			ip = this.getIp();
			port = this.getPort();
		} catch(e) { 
			log.info.log('warn', "exception", {
				guid: this.guid,
				exception: e
			});
		}

		log.access.log('info', 'disconnect', {
			guid: this.guid,
			ip: ip,
			port: port
		});
         
        this.socket.broadcast.emit('leave', {
            guid: this.guid
        });
        
        this.socket.removeAllListeners('talk');
        this.socket.removeAllListeners('command');
        this.socket.removeAllListeners('disconnect');

        this.room.leave(this);
    }
}