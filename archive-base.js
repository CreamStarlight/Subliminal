//this variable is loaded from other javascript scripts
var lang=optionTable.language;

var archiveData=[];
var languageSuffix={
    en:"",
    zhHans:"_CN",
    default:""
};

function template(strings, ...keys) {
    return (...values) => {
        const dict = values[values.length - 1] || {};
        const result = [strings[0]];
        keys.forEach((key, i) => {
            const value = Number.isInteger(key) ? values[key] : dict[key];
            result.push(value, strings[i + 1]);
        });
        return result.join("");
    };
}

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
        loadMarked:{
            en:"(Markdown reader still loading... Might be a bit slow.)",
            zhHans:"（Markdown处理脚本还在加载，可能会有点慢，也许可以耐心一点？）"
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
    }
]

function transFlush(){
    keys.forEach(e=>{
        document.getElementById(e.id).innerHTML=e.key[lang];
    })
}

async function showFile(name, auth, filename){
    const window=document.getElementById('itemContent');
    if(itemContent){
        console.log('Window found! Flushing.');
    }else{
        console.error('Whuh?!... But there isn\'t a window here. Did Cream/Miru break something?');
        return;
    }
    var resp;
    try{
        resp=await fetch('archive/'+filename);
    }catch(e){
        console.log("Something went wrong... ",e);
    }
    if(!resp.ok){
        const waiting=document.getElementById("waiting");
        if(waiting){
            waiting.style.display="block";
            waiting.innerHTML=`<span style='color: red'>${transTable.contTip.error[lang]}</span>`;
            return;
        }
    }
    const file = (await resp.text()).replaceAll('\r\n', '\n').replaceAll('\r', '\n');
    
    let content=marked.parse(file);
    console.log(marked.parse(file));
    window.innerHTML=content;
    const cur=document.getElementById("current");
    if (cur){
        cur.innerHTML=transTable.curRead.reading[lang](name,auth);
    }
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
        const itemName=e.name;
        const itemAuth=e.author;
        const itemFile=e.filename;

        let tab=document.createElement("p");
        tab.className="interact";
        tab.innerHTML=transTable.itemDesc[lang](itemName,itemAuth);
        
        tab.addEventListener('click', ()=>{
            showFile(e.name, e.author, e.filename);
        })

        items.append(tab);
    });
    
    if(waiting)waiting.style.display="none";
} 

async function readArchives(){
    try{
        const resp=await fetch("archive/archList.json").then(resp=>resp.json()).then(data=>{
            archiveData=data;
        }).then(createTabs).catch(error=>console.log("Something went wrong... ",error));
        console.log(archiveData);
    }catch(e){
        console.error("The archives failed to read the index! ",e);
    }
    return;
}

transFlush();
readArchives();