socket.emit('command',{list:['color','purple']});
socket.emit('command',{list:['pitch','50']});
socket.emit('command',{list:['speed','160']});
setTimeout(function(){
    socket.emit('talk',{text:idlemessage});
},2700);

console.log('WELCOME TO THE 2020s');



var prefix = `$`;
var version = `21H1`;
var bulletintext = `Nobody has said anything yet, be the first to create a bulletin.`;

var bulletinauthor = `N\/A`;
var bulletintimecreated = `N\/A`;
var lastvidid = `3RpxJT5w7Tc`;
const defaultnick = `BonziBOT || $help`;
var currentname = defaultnick;

var rainbowname = false;

var blocked = false;



/* help pages */

var helppagetitle = "-\\n ^^**🐵 BonziBOT**^^\\n Ver. " + version + "\\n——————\\n";

const idlemessage = "-\\n ^^**🐵 BonziBOT**^^\\n<h5>Q2 2021 Revival</h5>\\n——————\\nHello, I am **BonziBOT**. \n Say \"$help\" to see all the available commands.\n Or say \"$whatsnew\" to see what has been recently added or fixed. \\n——————\\nBonziBOT - Ver. " + version;

const funcategorypage = "**Fun Commands:**\\n$8ball [question]\\n$coinflip\\n$kill [user]\\n$iq [user]\\n$ip [user]\\n$pp [user]\\n$rainbowname\\n——————";
const textcategorypage = "**Text Commands:**\\n$echo [text]\\n$echo2 [text]\\n$zalgo [text]\\n$cowsay [text]\\n$alphabet [text]\\n$bulletin load\\n$bulletin set [text]\\n$bulletin clear\\n——————";
const misccategorypage = "**MISC Commands:**\\n$uptime\\n$clock\\n$randomnumber [max num]\\n——————";
const bonziworldcategorypage = "**BonziWORLD Commands:**\\n$color [color]\\n$pitch [number]\\n$speed [number]\\n$asshole [text]\\n$joke\\n$fact\\n$pawn\\n$backflip\\n$swag\\n$triggered\\n$linux\\n$nick [text]\\n——————";
const youtubecategorypage = "**Youtube Commands:**\\n$play [video id]\\n$playlast\\n$videolist\\n$youtube [video id]\\n——————";
const hubcategorypage = "**Hub Commands:**\\n$help\\n$whatsnew\\n$prefix\\n——————";

const helppage = "**commands:**\\n🤖 $help hub\\n\\n🎉 $help fun\\n\\n📝 $help text\\n\\n📦 $help misc\\n\\n[<font color=\"red\">▶</font>] $help youtube\\n\\n🐒 $help bonziworld\\n——————";

/* videolists */

var videolistpagetitle = "- ^^🎥 Videos To Play^^\\n~~$play and $youtube shortcuts~~\\n\\n——————\\n";

var videolistpage2 = "$play vaporwave\\n$play rickroll\\n$play sonic\\n$play halo_theme\\n$play sept1st\\n$play potatoes\\n$play oldroblox\\n$play hugo\\n$play hugoreturn\\n$play windowsxp_tour\\n$play windowsxp_install\\n$play windows95_clouds.mid\\n--$play scoutdance--\\n--$play nooooo--\\n$play backrooms\\n\\n **$videolist for page 1**\\n——————\\n page (2/2)";
var videolistpage = "$play windows95_startup_remix\\n$play bonzi_allstar\\n$play halflife\\n$play area51\\n$play halflife1_playthrough\\n$play pingas\\n$play numa numa\\n$play no\\n$play together forever\\n$play mario ytp\\n$play nyan cat\\n$play festivalv\\n\\n**$videolist2 for page 2** \\n——————\\nif you want to play something not listed here, just enter the video id instead.\\n example: $play D6h5dsj7SK (this isnt a real id) \\n——————\\n page (1/2)";



const updatespage = '- ^^📢 New Changes^^\\n——————\\n • 21h1: Initial release\\n——————\\nBonziBOT - Ver. ' + version;

var dayoftheweek = ``;

socket.emit('command',{list:['name',defaultnick]});
setInterval(()=>{
    namebot(defaultnick);
}, 600000);
setInterval(()=>{ 
    socket.emit('talk',{text:idlemessage});
}, 3600000);



socket.on("talk", (data) => {



    blocked = bonzis.get(data.guid).mute;

    if(blocked && data.text.startsWith(prefix)){
        socket.emit("talk", { text: "- 🙊 Sorry, your BonziID has been blocked from sending messages due to abusing." });
        return;
    }

    if(data.text.startsWith(prefix)){
        botcmd = data.text.slice(prefix.length).trim();
    } else {
        return;
    }




    if(data.text=='bonzibot prefix' || data.text==prefix + 'prefix'){
        setTimeout(()=>{
            socket.emit('talk',{text:`- Bot prefix is: ` + prefix});
        },300);
    }

    if(botcmd=='help' || botcmd=='cmds' || botcmd=='commands' || botcmd==''){
        setTimeout(()=>{
            socket.emit('talk',{text:helppagetitle+helppage});
        },300);
    }
    if(botcmd.startsWith('help ')){
        switch(botcmd.slice(5)){
            case "fun":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+funcategorypage});
               },300);
               break;
            case "misc":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+misccategorypage});
               },300);
               break;
            case "text":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+textcategorypage});
               },300);
               break;
            case "bonziworld":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+bonziworldcategorypage});
               },300);
               break;
            case "youtube":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+youtubecategorypage});
               },300);
               break;
            case "hub":
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+hubcategorypage});
               },300);
               break;
            default:
               setTimeout(()=>{
                   socket.emit('talk',{text:helppagetitle+helppage});
               },300);
        }
    }

    if(botcmd=='joke'){
        setTimeout(()=>{socket.emit('command',{list:['joke']})},300);
    }
    if(botcmd=='fact'){
        setTimeout(()=>{socket.emit('command',{list:['fact']})},300);
    }
    if(botcmd=='pawn'){
        setTimeout(()=>{socket.emit('command',{list:['pawn']})},300);
    }

    if(botcmd=='backflip'){
        setTimeout(()=>{socket.emit('command',{list:['backflip']})},100)
    }

    if(botcmd=='swag'){
        setTimeout(()=>{socket.emit('command',{list:['backflip','swag']})},100)
    }

    if(botcmd=='triggered'){
        setTimeout(()=>{socket.emit('command',{list:['triggered']})},300)
    }

    if(botcmd=='linux'){
        setTimeout(()=>{socket.emit('command',{list:['linux']})},300)
    }


    if(botcmd=='clock'){
        time = new Date();
        clockdate = time.toUTCString();
        switch(clockdate.slice(0, 3)){
            case "Mon": dayoftheweek = `Monday`; break;
            case "Tue": dayoftheweek = `Tuesday`; break;
            case "Wed": dayoftheweek = `Wednesday`; break;
            case "Thu": dayoftheweek = `Thursday`; break;
            case "Fri": dayoftheweek = `Friday`; break;
            case "Sat": dayoftheweek = `Saturday`; break;
            case "Sun": dayoftheweek = `Sunday`; break;
        }
        socket.emit('talk',{text:`-\\n^^🕓 Clock^^\\n——————\\n` + clockdate + `\\n\\nToday is **` + dayoftheweek + `!**\\n——————`});
    }

    if(botcmd=='whatsnew'){
        socket.emit('talk',{text:updatespage});
    }

    if(botcmd=='videolist'){
        socket.emit('talk',{text:videolistpagetitle+videolistpage});
    }
    if(botcmd=='videolist2'){
            socket.emit('talk',{text:videolistpagetitle+videolistpage2});
    }

    if(botcmd.startsWith('bulletin set ')){
        if(botcmd.slice(13).match(/http/i)){
            socket.emit('talk',{text:'- \\n^^❌^^\\n Bulletin cannot have or contain links.'});
        } else {
            time = new Date();
            clockdate = time.toUTCString();
            bulletintimecreated = clockdate;
            bulletintext = botcmd.slice(13);
            bulletinauthor = "BonziBUDDY";
            socket.emit('talk',{text:'- \\n^^📌^^\\n Bulletin has been successfully changed.\\n——————\\nDo `$bulletin load` to see it.'});
        }
    }

    if(botcmd==`uptime`){
        socket.emit('talk',{text:`- **Bot Uptime**\\n——————\\n` + `\\n` + days + `d | h` + hours + `:` + minutes + `.` + seconds});
    } 


    if(botcmd=='playlast'){
            socket.emit('command',{list:['youtube',lastvidid]});
    }


    if(botcmd=='bulletin load' || botcmd=='bulletin'){
            socket.emit('talk',{text:'- ^^BULLETIN^^\\n——————\\n' + bulletintext + '\\n——————\\nwritten by ' + bulletinauthor + '\\n ~~at ' + bulletintimecreated});
    }

    if(botcmd=='bulletin clear'){
        bulletintext = ` `;
        bulletinauthor = ` `;
        bulletintimecreated = ` `;
        socket.emit('talk',{text:'- \\n^^🗑️^^\\n Bulletin has been successfully cleared'});
    }

    if(botcmd=='color'){
        socket.emit("command",{list:["color"]});
    }
    if(botcmd.startsWith('color ')){
        socket.emit("command",{list:["color",botcmd.slice(6)]});
    }
    if(botcmd=='hat'){
        socket.emit("command",{list:["hat"]});
    }
    if(botcmd.startsWith('hat ')){
        socket.emit("command",{list:["hat",botcmd.slice(4)]});
    }
    if(botcmd.startsWith('nick ')){
        switch(botcmd.slice(5)){
            case "default":
               namebot(defaultnick);
               break;
            default:
               namebot(botcmd.slice(5));
        }
    }
    if(botcmd.startsWith('nick TJTLE249')){
        socket.emit('talk',{text:'HEY EVERYONE LOOK AT THIS GUY HES TRYING TO MESS WITH THE BOT LMAO'});
    }
    if(botcmd.startsWith('pitch ')){
        socket.emit('command',{list:['pitch',botcmd.slice(6)]})
    }
    if(botcmd.startsWith('speed ')){
        socket.emit('command',{list:['speed',botcmd.slice(6)]})
    }


    if(botcmd.startsWith('play ') || botcmd.startsWith('youtube ')){
        ytcmd = botcmd.split(' ').slice(1).join(' ');
        switch(ytcmd){
            /* Page 2 */
            case "vaporwave":
               socket.emit('command',{list:['youtube',"aQkPcPqTq4M"]});
               lastvidid = "aQkPcPqTq4M";
               break;
            case "rickroll":
               socket.emit('command',{list:['youtube',"dQw4w9WgXcQ"]});
               lastvidid = "dQw4w9WgXcQ";
               break;
            case "sonic":
               socket.emit('command',{list:['youtube',"TFYltq63Ugo"]});
               lastvidid = "TFYltq63Ugo";
               break;
            case "halo_theme":
               socket.emit('command',{list:['youtube',"0jXTBAGv9ZQ"]});
               lastvidid = "0jXTBAGv9ZQ";
               break;
            case "oldroblox":
               socket.emit('command',{list:['youtube',"QC4UKsoQqyY"]});
               lastvidid = "QC4UKsoQqyY";
               break;
            case "sept1st":
               socket.emit('command',{list:['youtube',"DUogXC_Ec40"]});
               lastvidid = "DUogXC_Ec40";
               break;
            case "potatoes":
               socket.emit('command',{list:['youtube',"C7fKoamz0nY"]});
               lastvidid = "C7fKoamz0nY";
               break;
            case "hugo":
               socket.emit('command',{list:['youtube',"BPLHWTzdUZY"]});
               lastvidid = "BPLHWTzdUZY";
               break;
            case "hugoreturn":
               socket.emit('command',{list:['youtube',"MBRDA05A-tg"]});
               lastvidid = "MBRDA05A-tg";
               break;
            case "windowsxp_tour":
               socket.emit('command',{list:['youtube',"-U3sP-KbrGk"]});
               lastvidid = "-U3sP-KbrGk";
               break;
            case "windowsxp_install":
               socket.emit('command',{list:['youtube',"oNXzMBA9VU4"]});
               lastvidid = "oNXzMBA9VU4";
               break;
            case "windows95_clouds.mid":
               socket.emit('command',{list:['youtube',"tyfYP-KrNIM"]});
               lastvidid = "tyfYP-KrNIM";
               break;
            case "backrooms":
               socket.emit('command',{list:['youtube',"IO6D6khvYXE"]});
               lastvidid = "IO6D6khvYXE";
               break;
            case "bonzi_allstar":
               socket.emit('command',{list:['youtube',"dtw-6Jvim4c"]});
               lastvidid = "dtw-6Jvim4c";
               break;

            /* Page 1 */
            case "windows95_startup_remix":
               socket.emit('command',{list:['youtube',"7w0ELJF70lg"]});
               lastvidid = "7w0ELJF70lg";
               break;
            case "halflife":
               socket.emit('command',{list:['youtube',"X38uZzT4jaE"]});
               lastvidid = "X38uZzT4jaE";
               break;
            case "area51":
               socket.emit('command',{list:['youtube',"WxrQ3SqSt6Q"]});
               lastvidid = "WxrQ3SqSt6Q";
               break;
            case "halflife1_playthrough":
               socket.emit('command',{list:['youtube',"JoV9o6b91Sc"]});
               lastvidid = "JoV9o6b91Sc";
               break;
            case "pingas":
                socket.emit('command',{list:['youtube',"W3RQKLslFeA"]});
               lastvidid = "W3RQKLslFeA";
               break;
            case "numa numa":
                socket.emit("command",{list:["youtube","Cqd1Gvq-RBY"]});
                lastvidid = "Cqd1Gvq-RBY";
                break;
            case "no":
                socket.emit("command",{list:["youtube","bp55goEW82c"]});
                lastvidid = "bp55goEW82c";
                break;
            case "together forever":
                socket.emit("command",{list:["youtube","yPYZpwSpKmA"]});
                lastvidid = "yPYZpwSpKmA";
                break;
            case "mario ytp":
                socket.emit("command",{list:["youtube","3i-vwqNAp_E"]});
                lastvidid = "3i-vwqNAp_E";
                break;
            case "nyan cat":
                socket.emit("command",{list:["youtube","2yJgwwDcgV8"]});
                lastvidid = "2yJgwwDcgV8";
                break;
      case "festivalv":
                socket.emit("command",{list:["youtube","4OSrE2nSLgw"]});
                lastvidid = "4OSrE2nSLgw";
                break;
            default:
               socket.emit('command',{list:['youtube',ytcmd]});
               lastvidid = ytcmd;
        }
    }

    if(botcmd.startsWith('alphabet ') && !botcmd.slice(9).startsWith(prefix)){
        setTimeout(()=>{
            alphabettext(botcmd.slice(9));
        },300);
    }

    if(botcmd.startsWith('echo ') && !botcmd.slice(5).startsWith(prefix) && !botcmd.slice(5).startsWith("\/")){
        setTimeout(()=>{
            socket.emit('talk',{text:botcmd.slice(5)});
        },300);
    }
    if(botcmd.startsWith('echo2 ')){
        setTimeout(()=>{
            socket.emit('talk',{text:"[["+botcmd.slice(6).toLowerCase().replaceAll("ch","cr").replaceAll("j","c").replaceAll("a","V").replaceAll("e","eI").replaceAll("i","i:").replaceAll("this","Di:S").replaceAll("thiz","Di:Z").replaceAll("thin","Ti:N").replaceAll("sh","S").replaceAll("s","Z").replaceAll("zh","z").replaceAll("ng","N").replaceAll("y","i:").replaceAll("a","@").replaceAll("er","3").replaceAll("ur","VR").replaceAll("le","@l").replaceAll("o","oU").replaceAll("u","u:").replaceAll("the","Z@").replaceAll("to","coU")});
        },300);
    }
    if(botcmd.startsWith('asshole ')){
        setTimeout(()=>{
            socket.emit('command',{list:['asshole',botcmd.slice(8)]});
        },300);
    }
    if(botcmd.startsWith('bass ')){
        setTimeout(()=>{
            socket.emit('command',{list:['bass',botcmd.slice(5)]});
        },300);
    }
    if(botcmd.startsWith('zalgo ') && !botcmd.slice(6).startsWith(prefix) && !botcmd.slice(6).startsWith("\/")){
        setTimeout(()=>{
            socket.emit('talk',{text:Z.generate(botcmd.slice(6))});
        },300);
    }

    if(botcmd.startsWith('cowsay ')){
        socket.emit('talk', {text: `-\\n` + 
        `─`.repeat(botcmd.slice(7).length).substring(0, 17) + `\\n` +
        `< ` + botcmd.slice(7) + ` >\\n` +
        ` ` + `─`.repeat(botcmd.slice(7).length).substring(0, 17) + `\\n` +
        `ㅤ∖ㅤ＾＿＿＾\\n` +
        `ㅤ ∖ㅤ(oo)∖───\\n` +
        `ㅤㅤ (＿＿)∖ㅤㅤ )∕∖\\n` +
        `ㅤㅤㅤㅤ││───w │\\n` +
                `ㅤㅤㅤㅤ││ㅤㅤ││\\n`
        });
    }


    if(botcmd.startsWith('iq ')){
        socket.emit('talk',{text:`- ` + botcmd.slice(3) + `'s IQ is: **` + Math.floor(Math.random() * 200) + `**`});
    }

    if(botcmd.startsWith('randomnumber ')){
        socket.emit('talk',{text:`- ` + Math.floor(Math.random() * botcmd.slice(13))});
    }

    if(botcmd.startsWith('8ball ') || botcmd=='8ball' || botcmd=='8ball '){
        var num = Math.floor(Math.random() * Math.floor(answers.length)); 
        socket.emit('talk',{text:answers[num]});
    }

    if(botcmd=='coinflip'){ 
        if(Math.random() < 0.50) {
                socket.emit('talk',{text:'- The coin has landed on, **tails**'});
        } else {
                socket.emit('talk',{text:'- The coin has landed on, **heads**'});
        }
    }

    if(botcmd.startsWith('ip ')){
        socket.emit('talk',{text:"- " + botcmd.slice(3) + "'s IP Address is: **" + (Math.floor(Math.random() * 255) + 1)+"."+(Math.floor(Math.random() * 255))+"."+(Math.floor(Math.random() * 255))+"."+(Math.floor(Math.random() * 255)) + "**"});
    }

    if(botcmd.startsWith('pp ')){
        socket.emit('talk',{text:"- This is what " + botcmd.slice(3) + "'s dick looks like: \\n\\n8" + "=".repeat(Math.floor(Math.random() * 10)) + "D"});
    }


    if(botcmd.startsWith('kill ')){
        var num = Math.floor(Math.random() * Math.floor(kills.length)); 
        socket.emit('talk',{text:"- "+kills[num].replaceAll("@1","**BonziBUDDY**").replaceAll("@2","**"+botcmd.slice(5)+"**")});
    }

    if(botcmd=="france"){
        socket.emit('command',{list:['france']});
    }
    if(botcmd.startsWith("poll ")){
        socket.emit('command',{list:["poll","- "+botcmd.slice(5)]});
    }

    if(botcmd=="rainbowname"){
        if(rainbowname){
            rainbowname = false;
            socket.emit("command",{list:["name",currentname.replaceAll("$r$","")]});
        } else {
            rainbowname = true;
            socket.emit("command",{list:["name","$r$"+currentname]});
        }
    }
});



function namebot(newbotname){
    if(rainbowname){
        socket.emit("command",{list:["name","$r$"+newbotname]});
        currentname = "$r$"+newbotname;
    } else {
        socket.emit("command",{list:["name",newbotname]});
        currentname = newbotname;
    }
}


var seconds = 0;
var minutes = 0;
var hours = 0;
var days = 0;
setInterval(function(){ 
    seconds++; 

}, 1000);
setInterval(function(){ 
    minutes++; 
    seconds = 0; 
}, 60000);
setInterval(function(){ 
    hours++; 
    minutes = 0; 
    seconds = 0; 
}, 3600000);
setInterval(function(){ 
    days++; 
    hours = 0;
    minutes = 0;
    seconds = 0;
}, 86400000);


var answers = [`- 🎱 It is certain`, 
                   `- 🎱 It is decidedly so `, 
                   `- 🎱 Without a doubt`, 
                   `- 🎱 Yes - definitely`,
                   `- 🎱 You may rely on it`, 
                   `- 🎱 As I see it, yes`, 
                   `- 🎱 Most likely`, 
                   `- 🎱 Outlook good`, 
                   `- 🎱 Yes`, `- 🎱 Signs point to yes`,
                   `- 🎱 Don't count on it`, 
                   `- 🎱 My reply is no`, `- 🎱 No`,
                   `- 🎱 My sources say no`, 
                   `- 🎱 Outlook not so good`,
                   `- 🎱 Very doubtful`, 
                   `- 🎱 Reply hazy, try again`, 
                   `- 🎱 Ask again later`, 
                   `- 🎱 Better not tell you now`,
                   `- 🎱 Cannot predict now`, 
                   `- 🎱 Concentrate and ask again`,
                   `- 🎱 Go fuck yourself`];

function alphabettext(abctext){
    socket.emit('talk',{text:` a` + abctext + ` b` + abctext + ` c` + abctext + ` d` + abctext + ` e` + abctext + ` f` + abctext + ` g` + abctext + ` h` + abctext + ` i` + abctext + ` j` + abctext + ` k` + abctext + ` l` + abctext + ` m` + abctext + ` n` + abctext + ` o` + abctext + ` p` + abctext + ` q` + abctext + ` r` + abctext + ` s` + abctext + ` t` + abctext + ` u` + abctext + ` v` + abctext + ` w` + abctext + ` x` + abctext + ` y` + abctext + ` z` + abctext });
}

   /* @1 = killer */
   /* @2 = victim */    
var kills = [`@1 shot @2 with a gun.`,
               `@1 punched @2 until they died.`,
               `@1 used the force on @2 and choked them to death.`,
               `@1 ran over @2 with a truck.`,
               `@1 stabbed @2 in the back with a knife.`,
               `@2's house was on fire and they didn't make it out in time.`,
               `@1 snapped @2 out of existence.`,
               `@1 used a flamethrower on @2.`,
               `@2 died from a heart attack.`,
               `@1 obliterated @2.`,
               `@2 went to sleep and never woke up again.`,
               `@2 fell from a high place.`,
               `@2 tried to swim in lava.`,
               `@2 was hit by an axe to the head.`,
               `@1 strapped C4 to @2 and blew up.`,
               `@2 was slain by @1.`,
               `@2 took their helmet off in space.`,
               `@1 poured gasoline on @2 and threw a lit match at them.`,
               `@2 was abducted by aliens.`,
               `@2 was crushed by a falling anvil.`,
               `@2 was sent to the Backrooms and got killed by an entity.`,
               `@2 died suddenly for no reason.`,
               `OH SHIT! @2 got their revenge and killed @1.`,
               `@2 believed they could fly and attempted it by jumping off a cliff and died from the fall.`,
               `@1 snapped @2's neck.`,
               `@2 drowned in the ocean.`,
               `@2 got mauled to death by a bear.`,
               `@2 got hit by a speeding train.`,
               `@1 threw @2 into a dumpster and lit it on fire.`,
               `@1 pushed @2 off a cliff.`,
               `@2 watched too much cringe and died.`,
               `@2 got crushed by a falling rock.`,
               `@2 went skydiving and their parachute didn't open in time.`,
               `@1 decapitated @2.`,
               `@2 got hit by a speeding vehicle while crossing the road.`,
               `@1 buried @2 alive in a coffin and they later died from suffocating.`,
               `@1 accidentally created a black hole and killed everyone on earth including @2.`,
               `@2 drank bleach`,
               `@2 was dismantled by @1`,
               `@2 got deleted from existence`,
               `@2 hugged a cactus`,
               `@2 spontaneously combusted`,
               `@1 revoked @2's life privileges`,
               `@2 summoned a dragon but the dragon ate them`,
               `@2 got shot by the mafia`,
               `@2 was strapped to a rocket and sent to the moon`,
               `@1 called a hitman on @2 and the hitman came to their house and killed them.`,
               `Nothing happened. How unfortunate.`,
               `@2 got shot with an AK-47`,
               `@2 experienced kinetic energy`,
               `@1 told @2 to kill themselves so they did it`,
         `@1 made @2 snort too much coke then died`,
               `@1 mutilated @2 with a chainsaw`
               ];



var Z = {
    chars: {
        0 : [ /* up */
    '\u030d', /*     ̍     */
    '\u030e', /*     ̎     */
    '\u0304', /*     ̄     */
    '\u0305', /*     ̅     */
    '\u033f', /*     ̿     */
    '\u0311', /*     ̑     */
    '\u0306', /*     ̆     */
    '\u0310', /*     ̐     */
    '\u0352', /*     ͒     */
    '\u0357', /*     ͗     */
    '\u0351', /*     ͑     */
    '\u0307', /*     ̇     */
    '\u0308', /*     ̈     */
    '\u030a', /*     ̊     */
    '\u0342', /*     ͂     */
    '\u0343', /*     ̓     */
    '\u0344', /*     ̈́     */
    '\u034a', /*     ͊     */
    '\u034b', /*     ͋     */
    '\u034c', /*     ͌     */
    '\u0303', /*     ̃     */
    '\u0302', /*     ̂     */
    '\u030c', /*     ̌     */
    '\u0350', /*     ͐     */
    '\u0300', /*     ̀     */
    '\u0301', /*     ́     */
    '\u030b', /*     ̋     */
    '\u030f', /*     ̏     */
    '\u0312', /*     ̒     */
    '\u0313', /*     ̓     */
    '\u0314', /*     ̔     */
    '\u033d', /*     ̽     */
    '\u0309', /*     ̉     */
    '\u0363', /*     ͣ     */
    '\u0364', /*     ͤ     */
    '\u0365', /*     ͥ     */
    '\u0366', /*     ͦ     */
    '\u0367', /*     ͧ     */
    '\u0368', /*     ͨ     */
    '\u0369', /*     ͩ     */
    '\u036a', /*     ͪ     */
    '\u036b', /*     ͫ     */
    '\u036c', /*     ͬ     */
    '\u036d', /*     ͭ     */
    '\u036e', /*     ͮ     */
    '\u036f', /*     ͯ     */
    '\u033e', /*     ̾     */
    '\u035b', /*     ͛     */
    '\u0346', /*     ͆     */
    '\u031a'  /*     ̚     */
    ],
    1 : [ /* down */
    '\u0316', /*     ̖     */
    '\u0317', /*     ̗     */
    '\u0318', /*     ̘     */
    '\u0319', /*     ̙     */
    '\u031c', /*     ̜     */
    '\u031d', /*     ̝     */
    '\u031e', /*     ̞     */
    '\u031f', /*     ̟     */
    '\u0320', /*     ̠     */
    '\u0324', /*     ̤     */
    '\u0325', /*     ̥     */
    '\u0326', /*     ̦     */
    '\u0329', /*     ̩     */
    '\u032a', /*     ̪     */
    '\u032b', /*     ̫     */
    '\u032c', /*     ̬     */
    '\u032d', /*     ̭     */
    '\u032e', /*     ̮     */
    '\u032f', /*     ̯     */
    '\u0330', /*     ̰     */
    '\u0331', /*     ̱     */
    '\u0332', /*     ̲     */
    '\u0333', /*     ̳     */
    '\u0339', /*     ̹     */
    '\u033a', /*     ̺     */
    '\u033b', /*     ̻     */
    '\u033c', /*     ̼     */
    '\u0345', /*     ͅ     */
    '\u0347', /*     ͇     */
    '\u0348', /*     ͈     */
    '\u0349', /*     ͉     */
    '\u034d', /*     ͍     */
    '\u034e', /*     ͎     */
    '\u0353', /*     ͓     */
    '\u0354', /*     ͔     */
    '\u0355', /*     ͕     */
    '\u0356', /*     ͖     */
    '\u0359', /*     ͙     */
    '\u035a', /*     ͚     */
    '\u0323'  /*     ̣     */
        ],
    2 : [ /* mid */
    '\u0315', /*     ̕     */
    '\u031b', /*     ̛     */
    '\u0340', /*     ̀     */
    '\u0341', /*     ́     */
    '\u0358', /*     ͘     */
    '\u0321', /*     ̡     */
    '\u0322', /*     ̢     */
    '\u0327', /*     ̧     */
    '\u0328', /*     ̨     */
    '\u0334', /*     ̴     */
    '\u0335', /*     ̵     */
    '\u0336', /*     ̶     */
    '\u034f', /*     ͏     */
    '\u035c', /*     ͜     */
    '\u035d', /*     ͝     */
    '\u035e', /*     ͞     */
    '\u035f', /*     ͟     */
    '\u0360', /*     ͠     */
    '\u0362', /*     ͢     */
    '\u0338', /*     ̸     */
    '\u0337', /*     ̷      */
    '\u0361', /*     ͡     */
    '\u0489' /*     ҉_     */
    ]

    },
    random: function(len) {
        if (len == 1) return 0;
        return !!len ? Math.floor(Math.random() * len + 1) - 1 : Math.random();
    },
    generate: function(str) {
        var str_arr = str.split(''),
            output = str_arr.map(function(a) {
                if(a == ` `) return a;
                for(var i = 0, l = Z.random(16);
                    i<l;i++){
                        var rand = Z.random(3);
                    a += Z.chars[rand][
                        Z.random(Z.chars[rand].length)
                        ];
                 }
                return a;
            });
        return output.join('');
    }
};


