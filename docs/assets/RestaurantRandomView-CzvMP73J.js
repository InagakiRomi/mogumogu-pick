import{$t as e,At as t,Dt as n,Ft as r,Ht as i,Nt as a,Ot as o,Pt as s,S as c,St as l,Wt as u,Xt as d,Zt as f,b as p,ct as m,en as h,jt as g,kt as ee,n as _,nn as v,on as y,r as b,t as x,u as S,w as C,x as w,y as T,zt as E}from"./index-BGMWyeU7.js";import{t as D}from"./axios-D0JJOMHd.js";import{t as O}from"./AppSelect-BEfHfbAB.js";import{t as k}from"./RestaurantSummary-Cx_JrJJN.js";import{n as te,t as A}from"./useErrorDialog-DySFUh4u.js";import{t as ne}from"./useRestaurantCategories-CER_WOZD.js";var j=C.extend({name:`progressbar`,style:`
    .p-progressbar {
        display: block;
        position: relative;
        overflow: hidden;
        height: dt('progressbar.height');
        background: dt('progressbar.background');
        border-radius: dt('progressbar.border.radius');
    }

    .p-progressbar-value {
        margin: 0;
        background: dt('progressbar.value.background');
    }

    .p-progressbar-label {
        color: dt('progressbar.label.color');
        font-size: dt('progressbar.label.font.size');
        font-weight: dt('progressbar.label.font.weight');
    }

    .p-progressbar-determinate .p-progressbar-value {
        height: 100%;
        width: 0%;
        position: absolute;
        display: none;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transition: width 1s ease-in-out;
    }

    .p-progressbar-determinate .p-progressbar-label {
        display: inline-flex;
    }

    .p-progressbar-indeterminate .p-progressbar-value::before {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
    }

    .p-progressbar-indeterminate .p-progressbar-value::after {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim-short 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) infinite;
        animation-delay: 1.15s;
    }

    @keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }

    @keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
`,classes:{root:function(e){var t=e.instance;return[`p-progressbar p-component`,{"p-progressbar-determinate":t.determinate,"p-progressbar-indeterminate":t.indeterminate}]},value:`p-progressbar-value`,label:`p-progressbar-label`}}),M={name:`ProgressBar`,extends:{name:`BaseProgressBar`,extends:T,props:{value:{type:Number,default:null},mode:{type:String,default:`determinate`},showValue:{type:Boolean,default:!0}},style:j,provide:function(){return{$pcProgressBar:this,$parentInstance:this}}},inheritAttrs:!1,computed:{progressStyle:function(){return{width:this.value+`%`,display:`flex`}},indeterminate:function(){return this.mode===`indeterminate`},determinate:function(){return this.mode===`determinate`},dataP:function(){return m({determinate:this.determinate,indeterminate:this.indeterminate})}}},N=[`aria-valuenow`,`data-p`],P=[`data-p`],F=[`data-p`],I=[`data-p`];M.render=function(e,n,r,o,s,c){return i(),g(`div`,E({role:`progressbar`,class:e.cx(`root`),"aria-valuemin":`0`,"aria-valuenow":e.value,"aria-valuemax":`100`,"data-p":c.dataP},e.ptmi(`root`)),[c.determinate?(i(),g(`div`,E({key:0,class:e.cx(`value`),style:c.progressStyle,"data-p":c.dataP},e.ptm(`value`)),[e.value!=null&&e.value!==0&&e.showValue?(i(),g(`div`,E({key:0,class:e.cx(`label`),"data-p":c.dataP},e.ptm(`label`)),[u(e.$slots,`default`,{},function(){return[a(y(e.value+`%`),1)]})],16,F)):t(``,!0)],16,P)):c.indeterminate?(i(),g(`div`,E({key:1,class:e.cx(`value`),"data-p":c.dataP},e.ptm(`value`)),null,16,I)):t(``,!0)],16,N)};var L={async getRandomRestaurant(e){return(await w.post(`/restaurants-random`,null,{params:{categoryId:e}})).data},async chooseRestaurant(e){return(await w.post(`/restaurants-random/choose/${e}`)).data},async clearRandomPool(){await w.post(`/restaurants-random/clear`)}},R={class:`restaurant-random-page`},z=[`aria-busy`],B={class:`page-heading`},V={class:`category-filter`},H={key:0,class:`pool-caption`},U={class:`section-heading`},W={id:`random-title`,class:`section-title`},G={key:0,class:`chosen-label`},K={key:1,class:`section-caption`},q={class:`random-result`,"aria-live":`polite`},J={key:`empty`,class:`random-placeholder`},Y={key:0,class:`pool-status`},X={class:`pool-heading`},re={class:`pool-count`},ie={class:`pool-caption`},ae={key:1,class:`pool-caption chosen-caption`},oe={class:`random-actions`},Z=S(r({__name:`RestaurantRandomView`,setup(r){let u=c(),m=h(null),S=h(null),C=n(()=>S.value??m.value?.restaurant),w=h(null),T=n(()=>w.value!==null),E=h(!1),j=h(!1),N=h(``),{errorVisible:P,errorMessage:F,showError:I}=te(),Z=h(0),{restaurantCategories:Q,categoriesLoading:$,loadRestaurantCategories:se}=ne(I),ce=n(()=>[{label:`全部分類`,value:0},...Q.value.map(e=>({label:e.categoryName,value:e.categoryId}))]);d(Z,()=>{m.value=null,S.value=null}),d(()=>u.accessGroupId,async()=>{Z.value=0,Q.value=[],m.value=null,S.value=null,E.value=!1,j.value=!1,await se()},{immediate:!0});let le=n(()=>{let e=C.value?.categoryId;return e==null?`未分類`:Q.value.find(t=>t.categoryId===e)?.categoryName??`未知分類`}),ue=n(()=>{let e=m.value;return!e||e.total<=0?0:e.remainingCount/e.total*100});async function de(){if(T.value||$.value||u.accessGroupId==null)return;w.value=`random`;let e=u.accessGroupId;try{let t=await L.getRandomRestaurant(Z.value||void 0);if(u.accessGroupId!==e)return;m.value=t,S.value=null}catch(t){if(u.accessGroupId!==e||A(t))return;if(D(t)&&t.response?.status===404){I(`目前分類沒有可抽選的餐廳，請選擇其他分類`);return}I(`抽選餐廳失敗，請稍後再試`)}finally{w.value=null}}async function fe(){if(T.value||u.accessGroupId==null)return;let e=u.accessGroupId;w.value=`clear`;try{if(await L.clearRandomPool(),u.accessGroupId!==e)return;m.value=null,S.value=null}catch(t){u.accessGroupId===e&&!A(t)&&I(`重置抽選失敗，請稍後再試`)}finally{w.value=null}}function pe(){m.value&&!T.value&&(N.value=``,E.value=!0)}async function me(){if(!m.value||T.value||!E.value)return;w.value=`choose`;let e=u.accessGroupId;N.value=``;try{let t=await L.chooseRestaurant(m.value.restaurant.restaurantId);if(u.accessGroupId!==e)return;S.value=t,m.value=null,E.value=!1,j.value=!0}catch(t){if(u.accessGroupId!==e||A(t))return;if(D(t))switch(t.response?.status){case 403:N.value=`沒有權限選擇此餐廳`;return;case 404:N.value=`找不到此餐廳，請取消後重新抽選`;return}N.value=`選擇餐廳失敗，請稍後再試`}finally{w.value=null}}return(n,r)=>(i(),g(`main`,R,[o(`section`,{class:`random-panel`,"aria-labelledby":`page-title`,"aria-busy":T.value},[o(`header`,B,[r[4]||=o(`div`,{class:`page-title`},[o(`h1`,{id:`page-title`},`抽選餐廳`),o(`p`,null,`今天吃什麼？`)],-1),o(`div`,V,[s(O,{id:`random-category`,modelValue:Z.value,"onUpdate:modelValue":r[0]||=e=>Z.value=e,label:`餐廳分類`,layout:`horizontal`,options:ce.value,loading:v($),disabled:T.value||v($)||E.value||j.value||v(u).accessGroupId==null},null,8,[`modelValue`,`options`,`loading`,`disabled`]),v(u).accessGroupId==null?(i(),g(`p`,H,`尚未取得群組資料。`)):t(``,!0)])]),o(`div`,U,[o(`h2`,W,[s(v(p),{icon:`lucide:utensils`,"aria-hidden":`true`}),r[5]||=a(` 今日的餐廳 `,-1)]),S.value?(i(),g(`span`,G,[s(v(p),{icon:`lucide:check`,"aria-hidden":`true`}),r[6]||=a(` 已選擇 `,-1)])):(i(),g(`span`,K,y(m.value?`抽選結果`:`尚未抽選`),1))]),o(`div`,q,[s(l,{name:`result`,mode:`out-in`},{default:f(()=>[C.value?(i(),ee(k,{key:C.value.restaurantId,restaurant:C.value,"category-name":le.value,compact:``},null,8,[`restaurant`,`category-name`])):(i(),g(`div`,J,[s(v(p),{icon:`lucide:dices`,width:`48`,height:`48`,"aria-hidden":`true`}),r[7]||=o(`h3`,null,`今天要吃哪一家？`,-1),r[8]||=o(`p`,null,`選擇餐廳分類後，即可開始抽選。`,-1)]))]),_:1}),s(x,{active:w.value===`random`,title:`餐廳抽選中...`,"show-timer":!1},null,8,[`active`])]),m.value?(i(),g(`div`,Y,[o(`div`,X,[r[9]||=o(`span`,null,`本輪剩餘餐廳`,-1),o(`span`,re,[o(`strong`,null,y(m.value.remainingCount),1),a(` / `+y(m.value.total)+` 間 `,1)])]),s(v(M),{value:ue.value,"show-value":!1,"aria-label":`本輪剩餘餐廳比例`,class:`pool-progress`},null,8,[`value`]),o(`p`,ie,y(m.value.remainingCount===0?`本輪已抽完，再次抽選將開始新一輪。`:`本輪已抽過的餐廳不會重複出現。`),1)])):S.value?(i(),g(`p`,ae,` 已儲存選擇紀錄，抽籤池已重置。 `)):t(``,!0),o(`div`,oe,[s(b,{type:`button`,variant:`pink`,disabled:T.value||v($)||v(u).accessGroupId==null,loading:w.value===`random`,onClick:de},{default:f(()=>[s(v(p),{icon:`lucide:shuffle`,width:`20`,height:`20`,"aria-hidden":`true`}),o(`span`,null,y(m.value?`再抽一次`:`抽選餐廳`),1)]),_:1},8,[`disabled`,`loading`]),s(b,{type:`button`,variant:`green`,disabled:T.value||!m.value,onClick:pe},{default:f(()=>[s(v(p),{icon:`lucide:check`,width:`20`,height:`20`,"aria-hidden":`true`}),r[10]||=o(`span`,null,`選擇這間`,-1)]),_:1},8,[`disabled`]),s(b,{type:`button`,variant:`beige`,disabled:T.value||v(u).accessGroupId==null,loading:w.value===`clear`,onClick:fe},{default:f(()=>[s(v(p),{icon:`lucide:rotate-ccw`,width:`18`,height:`18`,"aria-hidden":`true`}),r[11]||=o(`span`,null,`重置抽選`,-1)]),_:1},8,[`disabled`,`loading`])])],8,z),s(_,{visible:E.value,"onUpdate:visible":r[1]||=e=>E.value=e,type:`confirm`,title:`選擇餐廳`,message:`確定要選擇「${m.value?.restaurant.restaurantName??``}」嗎？`,"submit-label":`確定選擇`,loading:w.value===`choose`,"error-message":N.value,onSubmit:me},null,8,[`visible`,`message`,`loading`,`error-message`]),s(_,{visible:j.value,"onUpdate:visible":r[2]||=e=>j.value=e,type:`success`,title:`餐廳已選擇`,message:`今天就吃「${S.value?.restaurantName??``}」吧！`},null,8,[`visible`,`message`]),s(_,{visible:v(P),"onUpdate:visible":r[3]||=t=>e(P)?P.value=t:null,type:`error`,title:`發生錯誤`,message:v(F)},null,8,[`visible`,`message`])]))}}),[[`__scopeId`,`data-v-bf6454cf`]]);export{Z as default};