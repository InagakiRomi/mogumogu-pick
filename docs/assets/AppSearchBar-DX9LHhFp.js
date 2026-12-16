import{At as e,Dt as t,Et as n,Ft as r,Gt as i,Ht as a,Kt as o,Mt as s,Ot as c,Pt as l,Qt as u,Rt as d,Ut as f,Wt as p,Yt as m,Zt as h,b as g,ct as _,gt as v,jt as y,kt as b,m as x,nn as S,on as C,r as w,rn as T,u as E,w as D,wt as O,xt as k,yt as A,zt as j}from"./index-FWmZCgio.js";import{o as M}from"./useErrorDialog-TsE7K58K.js";import{t as N}from"./AppInput-DBxaFLMb.js";import{t as P}from"./AppSelect-lHIw-u3K.js";var F=D.extend({name:`togglebutton`,style:`
    .p-togglebutton {
        display: inline-flex;
        cursor: pointer;
        user-select: none;
        overflow: hidden;
        position: relative;
        color: dt('togglebutton.color');
        background: dt('togglebutton.background');
        border: 1px solid dt('togglebutton.border.color');
        padding: dt('togglebutton.padding');
        font-size: 1rem;
        font-family: inherit;
        font-feature-settings: inherit;
        transition:
            background dt('togglebutton.transition.duration'),
            color dt('togglebutton.transition.duration'),
            border-color dt('togglebutton.transition.duration'),
            outline-color dt('togglebutton.transition.duration'),
            box-shadow dt('togglebutton.transition.duration');
        border-radius: dt('togglebutton.border.radius');
        outline-color: transparent;
        font-weight: dt('togglebutton.font.weight');
    }

    .p-togglebutton-content {
        display: inline-flex;
        flex: 1 1 auto;
        align-items: center;
        justify-content: center;
        gap: dt('togglebutton.gap');
        padding: dt('togglebutton.content.padding');
        background: transparent;
        border-radius: dt('togglebutton.content.border.radius');
        transition:
            background dt('togglebutton.transition.duration'),
            color dt('togglebutton.transition.duration'),
            border-color dt('togglebutton.transition.duration'),
            outline-color dt('togglebutton.transition.duration'),
            box-shadow dt('togglebutton.transition.duration');
    }

    .p-togglebutton:not(:disabled):not(.p-togglebutton-checked):hover {
        background: dt('togglebutton.hover.background');
        color: dt('togglebutton.hover.color');
    }

    .p-togglebutton.p-togglebutton-checked {
        background: dt('togglebutton.checked.background');
        border-color: dt('togglebutton.checked.border.color');
        color: dt('togglebutton.checked.color');
    }

    .p-togglebutton-checked .p-togglebutton-content {
        background: dt('togglebutton.content.checked.background');
        box-shadow: dt('togglebutton.content.checked.shadow');
    }

    .p-togglebutton:focus-visible {
        box-shadow: dt('togglebutton.focus.ring.shadow');
        outline: dt('togglebutton.focus.ring.width') dt('togglebutton.focus.ring.style') dt('togglebutton.focus.ring.color');
        outline-offset: dt('togglebutton.focus.ring.offset');
    }

    .p-togglebutton.p-invalid {
        border-color: dt('togglebutton.invalid.border.color');
    }

    .p-togglebutton:disabled {
        opacity: 1;
        cursor: default;
        background: dt('togglebutton.disabled.background');
        border-color: dt('togglebutton.disabled.border.color');
        color: dt('togglebutton.disabled.color');
    }

    .p-togglebutton-label,
    .p-togglebutton-icon {
        position: relative;
        transition: none;
    }

    .p-togglebutton-icon {
        color: dt('togglebutton.icon.color');
    }

    .p-togglebutton:not(:disabled):not(.p-togglebutton-checked):hover .p-togglebutton-icon {
        color: dt('togglebutton.icon.hover.color');
    }

    .p-togglebutton.p-togglebutton-checked .p-togglebutton-icon {
        color: dt('togglebutton.icon.checked.color');
    }

    .p-togglebutton:disabled .p-togglebutton-icon {
        color: dt('togglebutton.icon.disabled.color');
    }

    .p-togglebutton-sm {
        padding: dt('togglebutton.sm.padding');
        font-size: dt('togglebutton.sm.font.size');
    }

    .p-togglebutton-sm .p-togglebutton-content {
        padding: dt('togglebutton.content.sm.padding');
    }

    .p-togglebutton-lg {
        padding: dt('togglebutton.lg.padding');
        font-size: dt('togglebutton.lg.font.size');
    }

    .p-togglebutton-lg .p-togglebutton-content {
        padding: dt('togglebutton.content.lg.padding');
    }

    .p-togglebutton-fluid {
        width: 100%;
    }
`,classes:{root:function(e){var t=e.instance,n=e.props;return[`p-togglebutton p-component`,{"p-togglebutton-checked":t.active,"p-invalid":t.$invalid,"p-togglebutton-fluid":n.fluid,"p-togglebutton-sm p-inputfield-sm":n.size===`small`,"p-togglebutton-lg p-inputfield-lg":n.size===`large`}]},content:`p-togglebutton-content`,icon:`p-togglebutton-icon`,label:`p-togglebutton-label`}}),I={name:`BaseToggleButton`,extends:M,props:{onIcon:String,offIcon:String,onLabel:{type:String,default:`Yes`},offLabel:{type:String,default:`No`},readonly:{type:Boolean,default:!1},tabindex:{type:Number,default:null},ariaLabelledby:{type:String,default:null},ariaLabel:{type:String,default:null},size:{type:String,default:null},fluid:{type:Boolean,default:null}},style:F,provide:function(){return{$pcToggleButton:this,$parentInstance:this}}};function L(e){"@babel/helpers - typeof";return L=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},L(e)}function R(e,t,n){return(t=z(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function z(e){var t=B(e,`string`);return L(t)==`symbol`?t:t+``}function B(e,t){if(L(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(L(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}var V={name:`ToggleButton`,extends:I,inheritAttrs:!1,emits:[`change`],methods:{getPTOptions:function(e){return(e===`root`?this.ptmi:this.ptm)(e,{context:{active:this.active,disabled:this.disabled}})},onChange:function(e){!this.disabled&&!this.readonly&&(this.writeValue(!this.d_value,e),this.$emit(`change`,e))},onBlur:function(e){var t,n;(t=(n=this.formField).onBlur)==null||t.call(n,e)}},computed:{active:function(){return this.d_value===!0},hasLabel:function(){return k(this.onLabel)&&k(this.offLabel)},label:function(){return this.hasLabel?this.d_value?this.onLabel:this.offLabel:`\xA0`},dataP:function(){return _(R({checked:this.active,invalid:this.$invalid},this.size,this.size))}},directives:{ripple:x}},H=[`tabindex`,`disabled`,`aria-pressed`,`aria-label`,`aria-labelledby`,`data-p-checked`,`data-p-disabled`,`data-p`],U=[`data-p`];V.render=function(t,n,r,i,s,l){var d=o(`ripple`);return u((a(),y(`button`,j({type:`button`,class:t.cx(`root`),tabindex:t.tabindex,disabled:t.disabled,"aria-pressed":t.d_value,onClick:n[0]||=function(){return l.onChange&&l.onChange.apply(l,arguments)},onBlur:n[1]||=function(){return l.onBlur&&l.onBlur.apply(l,arguments)}},l.getPTOptions(`root`),{"aria-label":t.ariaLabel,"aria-labelledby":t.ariaLabelledby,"data-p-checked":l.active,"data-p-disabled":t.disabled,"data-p":l.dataP}),[c(`span`,j({class:t.cx(`content`)},l.getPTOptions(`content`),{"data-p":l.dataP}),[p(t.$slots,`default`,{},function(){return[p(t.$slots,`icon`,{value:t.d_value,class:T(t.cx(`icon`))},function(){return[t.onIcon||t.offIcon?(a(),y(`span`,j({key:0,class:[t.cx(`icon`),t.d_value?t.onIcon:t.offIcon]},l.getPTOptions(`icon`)),null,16)):e(``,!0)]}),c(`span`,j({class:t.cx(`label`)},l.getPTOptions(`label`)),C(l.label),17)]})],16,U)],16,H)),[[d]])};var W=D.extend({name:`selectbutton`,style:`
    .p-selectbutton {
        display: inline-flex;
        user-select: none;
        vertical-align: bottom;
        outline-color: transparent;
        border-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton .p-togglebutton {
        border-radius: 0;
        border-width: 1px 1px 1px 0;
    }

    .p-selectbutton .p-togglebutton:focus-visible {
        position: relative;
        z-index: 1;
    }

    .p-selectbutton .p-togglebutton:first-child {
        border-inline-start-width: 1px;
        border-start-start-radius: dt('selectbutton.border.radius');
        border-end-start-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton .p-togglebutton:last-child {
        border-start-end-radius: dt('selectbutton.border.radius');
        border-end-end-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton.p-invalid {
        outline: 1px solid dt('selectbutton.invalid.border.color');
        outline-offset: 0;
    }

    .p-selectbutton-fluid {
        width: 100%;
    }
    
    .p-selectbutton-fluid .p-togglebutton {
        flex: 1 1 0;
    }
`,classes:{root:function(e){var t=e.props;return[`p-selectbutton p-component`,{"p-invalid":e.instance.$invalid,"p-selectbutton-fluid":t.fluid}]}}}),G={name:`BaseSelectButton`,extends:M,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,multiple:Boolean,allowEmpty:{type:Boolean,default:!0},dataKey:null,ariaLabelledby:{type:String,default:null},size:{type:String,default:null},fluid:{type:Boolean,default:null}},style:W,provide:function(){return{$pcSelectButton:this,$parentInstance:this}}};function K(e,t){var n=typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(!n){if(Array.isArray(e)||(n=Y(e))||t){n&&(e=n);var r=0,i=function(){};return{s:i,n:function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}},e:function(e){throw e},f:i}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}var a,o=!0,s=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return o=e.done,e},e:function(e){s=!0,a=e},f:function(){try{o||n.return==null||n.return()}finally{if(s)throw a}}}}function q(e){return Z(e)||X(e)||Y(e)||J()}function J(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Y(e,t){if(e){if(typeof e==`string`)return Q(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Q(e,t):void 0}}function X(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function Z(e){if(Array.isArray(e))return Q(e)}function Q(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var $={name:`SelectButton`,extends:G,inheritAttrs:!1,emits:[`change`],methods:{getOptionLabel:function(e){return this.optionLabel?A(e,this.optionLabel):e},getOptionValue:function(e){return this.optionValue?A(e,this.optionValue):e},getOptionRenderKey:function(e){return this.dataKey?A(e,this.dataKey):this.getOptionLabel(e)},isOptionDisabled:function(e){return this.optionDisabled?A(e,this.optionDisabled):!1},isOptionReadonly:function(e){if(this.allowEmpty)return!1;var t=this.isSelected(e);return this.multiple?t&&this.d_value.length===1:t},onOptionSelect:function(e,t,n){var r=this;if(!(this.disabled||this.isOptionDisabled(t)||this.isOptionReadonly(t))){var i=this.isSelected(t),a=this.getOptionValue(t),o;if(this.multiple){if(i){if(o=this.d_value.filter(function(e){return!v(e,a,r.equalityKey)}),!this.allowEmpty&&o.length===0)return}else o=this.d_value?[].concat(q(this.d_value),[a]):[a]}else{if(i&&!this.allowEmpty)return;o=i?null:a}this.writeValue(o,e),this.$emit(`change`,{originalEvent:e,value:o})}},isSelected:function(e){var t=!1,n=this.getOptionValue(e);if(this.multiple){if(this.d_value){var r=K(this.d_value),i;try{for(r.s();!(i=r.n()).done;){var a=i.value;if(v(a,n,this.equalityKey)){t=!0;break}}}catch(e){r.e(e)}finally{r.f()}}}else t=v(this.d_value,n,this.equalityKey);return t}},computed:{equalityKey:function(){return this.optionValue?null:this.dataKey},dataP:function(){return _({invalid:this.$invalid})}},directives:{ripple:x},components:{ToggleButton:V}},ee=[`aria-labelledby`,`data-p`];$.render=function(e,t,r,o,l,u){var d=i(`ToggleButton`);return a(),y(`div`,j({class:e.cx(`root`),role:`group`,"aria-labelledby":e.ariaLabelledby},e.ptmi(`root`),{"data-p":u.dataP}),[(a(!0),y(n,null,f(e.options,function(t,n){return a(),b(d,{key:u.getOptionRenderKey(t),modelValue:u.isSelected(t),onLabel:u.getOptionLabel(t),offLabel:u.getOptionLabel(t),disabled:e.disabled||u.isOptionDisabled(t),unstyled:e.unstyled,size:e.size,readonly:u.isOptionReadonly(t),onChange:function(e){return u.onOptionSelect(e,t,n)},pt:e.ptm(`pcToggleButton`)},s({_:2},[e.$slots.option?{name:`default`,fn:h(function(){return[p(e.$slots,`option`,{option:t,index:n},function(){return[c(`span`,j({ref_for:!0},e.ptm(`pcToggleButton`).label),C(u.getOptionLabel(t)),17)]})]}),key:`0`}:void 0]),1032,[`modelValue`,`onLabel`,`offLabel`,`disabled`,`unstyled`,`size`,`readonly`,`onChange`,`pt`])}),128))],16,ee)};var te={class:`app-search-bar`},ne={class:`keyword-field`},re={key:0,class:`filter-row`},ie=E(r({__name:`AppSearchBar`,props:d({idPrefix:{default:`app-search`},keywordLabel:{default:`關鍵字`},placeholder:{default:`輸入關鍵字`},sortLabel:{default:`排序方式`},sortOptions:{default:()=>[]},categoryOptions:{default:()=>[]}},{keyword:{default:``},keywordModifiers:{},sort:{default:``},sortModifiers:{},categories:{default:()=>[]},categoriesModifiers:{}}),emits:d([`search`,`reset`],[`update:keyword`,`update:sort`,`update:categories`]),setup(n,{emit:r}){let i=m(n,`keyword`),o=m(n,`sort`),s=m(n,`categories`),u=r,d=t(()=>[{label:`全部`,value:null},...n.categoryOptions.map(e=>({label:e,value:e}))]),f=t({get(){return s.value[0]??null},set(e){e===null?s.value=[]:s.value=[e]}});return(t,r)=>(a(),y(`section`,te,[c(`div`,{class:T([`search-row`,{"search-row--custom":t.$slots.controls}])},[p(t.$slots,`controls`,{},()=>[c(`div`,ne,[l(S(g),{icon:`mdi:magnify`,class:`search-icon`}),l(N,{id:`${n.idPrefix}-keyword`,modelValue:i.value,"onUpdate:modelValue":r[0]||=e=>i.value=e,label:n.keywordLabel,placeholder:n.placeholder,class:`keyword-input`,onKeyup:r[1]||=O(e=>u(`search`),[`enter`])},null,8,[`id`,`modelValue`,`label`,`placeholder`])]),l(w,{type:`button`,label:`搜尋`,class:`search-button`,onClick:r[2]||=e=>u(`search`)}),l(w,{type:`button`,label:`清除篩選條件`,class:`search-button`,onClick:r[3]||=e=>u(`reset`)})],!0)],2),n.sortOptions.length?(a(),y(`div`,re,[l(P,{id:`${n.idPrefix}-sort`,modelValue:o.value,"onUpdate:modelValue":r[4]||=e=>o.value=e,label:n.sortLabel,options:n.sortOptions,"append-to":`self`},null,8,[`id`,`modelValue`,`label`,`options`])])):e(``,!0),n.categoryOptions.length?(a(),b(S($),{key:1,modelValue:f.value,"onUpdate:modelValue":r[5]||=e=>f.value=e,options:d.value,"option-label":`label`,"option-value":`value`,"allow-empty":!1,"aria-label":`分類選項`,unstyled:``,class:`category-list`,pt:{pcToggleButton:{root:{class:`category-button`}}}},null,8,[`modelValue`,`options`])):e(``,!0)]))}}),[[`__scopeId`,`data-v-597981f4`]]);export{ie as t};