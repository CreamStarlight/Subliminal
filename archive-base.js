//this variable is loaded from other javascript scripts
var lang=optionTable.language;

var archiveData=[];
var languageSuffix={
    en:"",
    zhHans:"_CN",
    default:""
};
var totalItems=0;

var transTable={
    title:{
        en:"THE ARCHIVES",
        zhHans:"档案馆"
    },
    itemTip:{
        tip:{
            en:"(We're loading stuff there... Please be patient!)",
            zhHans:"（正在加载中，请稍候！）"
        },
        nothing:{
            en:"(...But nothing came.)",
            zhHans:"（……但是什么都没有出现。）"
        }
    },
    contTip:{
        tip:{
            en:"(Click on any of the item to view the content.)",
            zhHans:"（点击任意物品查看其内容。）"
        },
        error:{
            en:"(Something went horribly wrong while we're trying to read the item you've chosen. Please tell Cream/Miru about it...)",
            zhHans:"（在读取你所要查看的物品时搞砸了……赶紧联系克利姆/米露修bug吧！）"
        },
        nothing:{
            en:"(...It doesn't seem like there are any items existing here. Come back later?)",
            zhHans:"（目前档案馆还没收藏任何东西。过几天再来吧？）"
        },
        loadFile:{
            en:"(Fetching item content...)",
            zhHans:"（正在读取物品内容……）"
        },
        notloaded:{
            en:"(...Markdown parser isn't loaded. Please check your network and then refresh.)",
            zhHans:"（Markdown解释器未能加载。检查一下网络，然后刷新吧？）"
        }
    },
    curRead:{
        empty:{
            en:"Currently viewing: None",
            zhHans:"正在阅读：无"
        },
        reading:{
            en:(name, auth)=>`Currently viewing: ${name} by ${auth}`,
            zhHans:(name, auth)=>`正在阅读：${name}（作者：${auth}）`
        }
    },
    tagItem:{
        en:"Items",
        zhHans:"物品"
    },
    itemDesc:{
        en:(name, auth)=>`${name} <span style="opacity: 0.5">by ${auth}</span>`,
        zhHans:(name, auth)=>`${name} <span style="opacity: 0.5">—— ${auth}</span>`
    },
    contLabel:{
        edited:{
            en:'(This might not appear as in-game, as Cream/Miru fixed a few grammar and wording errors in it.)',
            zhHans:'（由于克利姆/米露修了几处语法和用词错误，这个物品的内容与游戏内对应物不同。）'
        },
        deprecated:{
            en:'<span style="color: red">(This item has been sent into the void realm and no longer be counted as a part of Subliminal...)</span>',
            zhHans:'<span style="color: red">（这个物品以及相关剧情已经被废弃了……）</span>'
        },
        legacy:{
            en:'(You found the bits from Subliminal\'s legacy. There\'s not many of them now...)',
            zhHans:'（这是……从2026年8月时期的旧Subliminal遗留下来的东西？！也许你应该好好读读，这里还有的这类物品不多了……）'
        }
    },
    readTip:{
        en:'Tip: If the content window cannot display the full content, try scrolling.',
        zhHans:'提示：物品内容显示不全的话可以试试用鼠标滚动！'
    },
    progTip:{
        tip:{
            en:'Collection Progress',
            zhHans:'收藏进度'
        },
        indeterminate:{
            en:'Indeterminate',
            zhHans:'未定'
        }
    }
}

var labelAttribs={
    edited:{},
    deprecated:{
        color:"red"
    },
    legacy:{
        opacity: 0.5
    }
}

var keys=[
    {
        id: "titlesd",
        key: transTable.title
    },
    {
        id: "waiting",
        key: transTable.contTip.tip
    },
    {
        id: "reading",
        key: transTable.itemTip.tip
    },
    {
        id: "current",
        key: transTable.curRead.empty
    },
    {
        id: "mark",
        key: transTable.tagItem
    },
    {
        id: "tip",
        key: transTable.readTip
    },
    {
        id: "progTip",
        key: transTable.progTip.tip
    },
    {
        id: "progressed",
        key: transTable.progTip.indeterminate
    }
]

var labelStorage={};

function transFlush(){
    keys.forEach(e=>{
        document.getElementById(e.id).innerHTML=e.key[lang];
    })
}

var categoryDisp={
    all:{
        func:function(c){
            return true;
        },
        lang:{
            en:'All',
            zhHans:'全部'
        }
    },
    literature:{
        func:function(c){
            if(c=="literature")return true;
            return false;
        },
        lang:{
            en:'Literature',
            zhHans:'文学'
        }
    },
    story:{
        func:function(c){
            if(c=="story")return true;
            return false;
        },
        lang:{
            en:'Story',
            zhHans:'故事'
        }
    },
    debug:{
        func:function(c){
            if(c=="debug")return true;
            return false;
        },
        lang:{
            en:'Debug',
            zhHans:'调试'
        }
    }
}

async function showFile(name, auth, filename){
    const window=document.getElementById('itemContent');
    const waiting=document.getElementById("waiting");
    if(itemContent){
        console.log('Window found! Flushing.');
    }else{
        console.error('Whuh?!... But there isn\'t a window here. Did Cream/Miru break something?');
        return;
    }
    var resp;
    try{
        resp=await fetch('archive/'+filename+'.md');
    }catch(e){
        console.log("Something went wrong... ",e);
    }
    if(!resp.ok){
        if(waiting){
            waiting.innerHTML=`<span style='color: red'>${transTable.contTip.error[lang]}</span>`;
            return;
        }
    }
    const file = (await resp.text()).replaceAll('\r\n', '\n').replaceAll('\r', '\n');
    
    let content="";
    try{
        content=marked.parse(file);
    }catch(e){
        waiting.innerHTML=`<span style='color: yellow'>${transTable.contTip.notloaded[lang]}</span>`;
    }
    window.innerHTML=content;
    waiting.innerHTML="";
    
    var first=true;
    labelStorage[filename].forEach(label=>{
        if(first){
            first=false;
        }else{
            waiting.append("<br/>");   
        }
        waiting.innerHTML=waiting.innerHTML+(transTable.contLabel[label][lang]);
    })

    const cur=document.getElementById("current");
    if (cur){
        cur.innerHTML=transTable.curRead.reading[lang](name,auth);
    }
}

function changeDisplayed(n){
    let str;
    if(n==totalItems){
        str=totalItems.toString();
    }else{
        str=n.toString()+'/'+totalItems.toString();
    }
    document.getElementById("displayed").textContent=str;
}

function createTabs(){
    const items=document.getElementById("tableOfItems");
    const waiting=document.getElementById("reading");
    if(archiveData.length==0){
        if(waiting){
            waiting.textContent=`${transTable.itemTip.nothing[lang]}`;
        }
        const tip=document.getElementById("waiting");
        if(tip){
            tip.textContent=`${transTable.contTip.nothing[lang]}`;
        }
        return;
    }
    archiveData.forEach(e => {
        if(e.require){
            if(localStorage.getItem(e.require)!="enabled") return;
        }
        const itemName=e.name;
        const itemAuth=e.author;
        const itemFile=e.filename;
        const itemLabel=e.label;

        let tab=document.createElement("p");
        tab.className="interact";
        tab.innerHTML=transTable.itemDesc[lang](itemName,itemAuth);
        tab.id="item_"+itemFile;
        tab.addEventListener('click', ()=>{
            showFile(e.name, e.author, e.filename);
        })

        itemLabel.forEach(label=>{
            for(let effect in labelAttribs[label]){
                tab.style[effect]=labelAttribs[label][effect];
            }
        })
        labelStorage[itemFile]=itemLabel;
        items.append(tab);
        totalItems=totalItems+1;
    });
    changeDisplayed(totalItems);
    if(waiting)waiting.style.display="none";
}

function buildFilter(){
    const tab=document.getElementById("categories");
    for(let category in categoryDisp){
        let button=document.createElement("span");
        button.className="category interact";
        button.textContent=categoryDisp[category].lang[lang];
        button.addEventListener("click",()=>{
            var i=0;
            archiveData.forEach(e=>{
                const itemInstance=document.getElementById("item_"+e.filename);
                if(itemInstance===null || itemInstance===undefined)return;
                const itemCategory=e.category;
                if(categoryDisp[category].func(itemCategory)){
                    itemInstance.style.display="block";
                    i=i+1;
                }else{
                    itemInstance.style.display="none";
                }
            })
            changeDisplayed(i);
        })
        tab.append(button);
    }
    if(tab.scrollWidth>tab.clientWidth){
        document.getElementById("cat-L").style.display="block";
        document.getElementById("cat-R").style.display="block";
    }
}

async function readArchives(){
    try{
        const resp=await fetch("archive/archList.json").then(resp=>resp.json()).then(data=>{
            archiveData=data;
        }).then(createTabs).catch(error=>console.log("Something went wrong... ",error));
    }catch(e){
        console.error("The archives failed to read the index! ",e);
    }
    return;
}

transFlush();
readArchives();
buildFilter();