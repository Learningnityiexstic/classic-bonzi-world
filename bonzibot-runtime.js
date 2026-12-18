const fs = require("fs");
const path = require("path");
const vm = require("vm");
const io = require("socket.io-client-v2");
const settings = require("./settings.json");
const log = require("./log.js").log;

function loadSource() {
    const source = fs.readFileSync(path.join(__dirname, "bonzibot.js"), "utf8");
    new vm.Script(source, { filename: "bonzibot.js" });
    return source;
}

const botSource = loadSource();

function getDefaultNick(source) {
    const match = source.match(/const defaultnick = `([^`]*)`;/);
    return match ? match[1] : "BonziBOT";
}

function startBonziBot(room, source = botSource) {
    if (!room || room.botRuntime || room.isFull()) return null;

    const port = process.env.PORT || settings.port;
    const socket = io(`http://127.0.0.1:${port}`, {
        forceNew: true,
        reconnection: false,
        timeout: 5000
    });
    const timers = new Set();
    let stopped = false;
    let scriptStarted = false;

    function clearTimers() {
        for (const timer of timers) {
            clearTimeout(timer);
            clearInterval(timer);
        }
        timers.clear();
    }

    const runtime = {
        socket,
        socketId: null,
        guid: null,
        stop() {
            if (stopped) return;
            stopped = true;
            clearTimers();
            if (room.botRuntime === runtime) room.botRuntime = null;
            socket.disconnect();
        }
    };
    room.botRuntime = runtime;

    function trackTimeout(callback, delay, ...args) {
        const timer = setTimeout(() => {
            timers.delete(timer);
            if (!stopped && typeof callback === "function") callback(...args);
        }, delay);
        timers.add(timer);
        return timer;
    }

    function trackInterval(callback, delay, ...args) {
        const timer = setInterval(() => {
            if (!stopped && typeof callback === "function") callback(...args);
        }, delay);
        timers.add(timer);
        return timer;
    }

    function clearTrackedTimer(timer) {
        clearTimeout(timer);
        clearInterval(timer);
        timers.delete(timer);
    }

    socket.on("connect", () => {
        if (stopped) return;
        if (!room.keepBotOnline && !room.users.some(user => !user.private.isBonziBot)) {
            runtime.stop();
            return;
        }

        runtime.socketId = socket.id;
        socket.emit("login", { name: getDefaultNick(source), room: room.rid });
    });

    socket.on("room", data => {
        if (stopped || !data || data.room !== room.rid) {
            runtime.stop();
            return;
        }
        if (scriptStarted) return;

        const botUser = room.users.find(user => user.socket.id === socket.id);
        if (!botUser || !botUser.private.isBonziBot) {
            log.info.log("warn", "bonzibotLoginMismatch", { room: room.rid });
            runtime.stop();
            return;
        }

        runtime.guid = botUser.guid;
        scriptStarted = true;

        const bonzis = {
            get(guid) {
                const user = room.users.find(roomUser => roomUser.guid === guid);
                return { mute: Boolean(user && user.private && user.private.botMuted) };
            }
        };

        try {
            vm.runInNewContext(source, {
                socket,
                bonzis,
                console,
                setTimeout: trackTimeout,
                setInterval: trackInterval,
                clearTimeout: clearTrackedTimer,
                clearInterval: clearTrackedTimer
            }, {
                filename: "bonzibot.js",
                timeout: 2000
            });
        } catch (error) {
            log.info.log("error", "bonzibotScriptError", {
                room: room.rid,
                error: error
            });
            runtime.stop();
        }
    });

    socket.on("loginFail", data => {
        log.info.log("warn", "bonzibotLoginFail", {
            room: room.rid,
            reason: data && data.reason
        });
        runtime.stop();
    });

    socket.on("connect_error", error => {
        log.info.log("warn", "bonzibotConnectError", {
            room: room.rid,
            error: error && error.message
        });
        runtime.stop();
    });

    socket.on("disconnect", () => {
        stopped = true;
        clearTimers();
        if (room.botRuntime === runtime) room.botRuntime = null;
    });

    return runtime;
}

startBonziBot.loadSource = loadSource;

module.exports = startBonziBot;
