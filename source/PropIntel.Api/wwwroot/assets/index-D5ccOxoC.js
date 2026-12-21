const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/Site-CGF_mzql.js","assets/clock-DYK0iF7p.js","assets/Site-CeKlmA0A.css","assets/Shell-D9tYcZTo.js","assets/Shell-BYnILocV.css","assets/FieldApp-Cy3txXP9.js","assets/FieldApp-OO2mYVg5.css","assets/PricingReport-BgeHBJSL.js","assets/PricingReport-CxaY9jZM.css"])))=>i.map(i=>d[i]);
var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),s=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(let c of r(i))!a.call(e,c)&&c!==o&&(s=n(i,c),t(e,c,{get:s&&s.get&&!s.configurable?s.get:()=>i[c],enumerable:!s||s.enumerable}));return e},c=(n,r,o)=>(o=n==null?{}:e(i(n)),s(r||!n||!n.__esModule||!a.call(n,`default`)?t(o,`default`,{value:n,enumerable:!0}):o,n));(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var l=o((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator;function h(e){return typeof e!=`object`||!e?null:(e=m&&e[m]||e[`@@iterator`],typeof e==`function`?e:null)}var g={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},_=Object.assign,v={};function y(e,t,n){this.props=e,this.context=t,this.refs=v,this.updater=n||g}y.prototype.isReactComponent={},y.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},y.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function b(){}b.prototype=y.prototype;function x(e,t,n){this.props=e,this.context=t,this.refs=v,this.updater=n||g}var ee=x.prototype=new b;ee.constructor=x,_(ee,y.prototype),ee.isPureReactComponent=!0;var te=Array.isArray;function S(){}var C={H:null,A:null,T:null,S:null},ne=Object.prototype.hasOwnProperty;function w(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function re(e,t){return w(e.type,t,e.props)}function ie(e){return typeof e==`object`&&!!e&&e.$$typeof===t}function ae(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}var oe=/\/+/g;function se(e,t){return typeof e==`object`&&e&&e.key!=null?ae(``+e.key):t.toString(36)}function ce(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(S,S):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function le(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,le(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+se(e,0):a,te(o)?(i=``,c!=null&&(i=c.replace(oe,`$&/`)+`/`),le(o,r,i,``,function(e){return e})):o!=null&&(ie(o)&&(o=re(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(oe,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(te(e))for(var u=0;u<e.length;u++)a=e[u],s=l+se(a,u),c+=le(a,r,i,s,o);else if(u=h(e),typeof u==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+se(a,u++),c+=le(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return le(ce(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function ue(e,t,n){if(e==null)return e;var r=[],i=0;return le(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function de(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var fe=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function pe(e){var t=C.T,n={};n.types=t===null?null:t.types,C.T=n;try{var r=e(),i=C.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(S,fe)}catch(e){fe(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),C.T=t}}function me(e){var t=C.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else pe(me.bind(null,e))}var he={map:ue,forEach:function(e,t,n){ue(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return ue(e,function(){t++}),t},toArray:function(e){return ue(e,function(e){return e})||[]},only:function(e){if(!ie(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=he,e.Component=y,e.Fragment=r,e.Profiler=a,e.PureComponent=x,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=C,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return C.H.useMemoCache(e)}},e.addTransitionType=me,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=_({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!ne.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return w(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)ne.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)i[r]===void 0&&(i[r]=o[r]);return w(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=ie,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:de}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=pe,e.unstable_useCacheRefresh=function(){return C.H.useCacheRefresh()},e.use=function(e){return C.H.use(e)},e.useActionState=function(e,t,n){return C.H.useActionState(e,t,n)},e.useCallback=function(e,t){return C.H.useCallback(e,t)},e.useContext=function(e){return C.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return C.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return C.H.useEffect(e,t)},e.useEffectEvent=function(e){return C.H.useEffectEvent(e)},e.useId=function(){return C.H.useId()},e.useImperativeHandle=function(e,t,n){return C.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return C.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return C.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return C.H.useMemo(e,t)},e.useOptimistic=function(e,t){return C.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return C.H.useReducer(e,t,n)},e.useRef=function(e){return C.H.useRef(e)},e.useState=function(e){return C.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return C.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return C.H.useTransition()},e.version=`19.3.1`})),u=o(((e,t)=>{t.exports=l()})),d=o((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,ee||(ee=!0,re());else{var t=n(l);t!==null&&oe(x,t.startTime-e)}}}var ee=!1,te=-1,S=5,C=-1;function ne(){return g?!0:!(e.unstable_now()-C<S)}function w(){if(g=!1,ee){var t=e.unstable_now();C=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(te),te=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&ne());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&oe(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?re():ee=!1}}}var re;if(typeof y==`function`)re=function(){y(w)};else if(typeof MessageChannel<`u`){var ie=new MessageChannel,ae=ie.port2;ie.port1.onmessage=w,re=function(){ae.postMessage(null)}}else re=function(){_(w,0)};function oe(t,n){te=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):S=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(te),te=-1):h=!0,oe(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,ee||(ee=!0,re()))),r},e.unstable_shouldYield=ne,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),f=o(((e,t)=>{t.exports=d()})),p=o((e=>{var t=u();function n(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function r(){}var i={d:{f:r,r:function(){throw Error(n(522))},D:r,C:r,L:r,m:r,X:r,S:r,M:r},p:0,findDOMNode:null},a=Symbol.for(`react.portal`),o=Symbol.for(`react.recoverable`),s=Symbol.for(`react.optimistic_key`);function c(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:a,key:r==null?null:r===s?s:``+r,children:e,containerInfo:t,implementation:n}}var l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function d(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=i,e.browser=function(e){return{$$typeof:o,_reason:e}},e.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(n(299));return c(e,t,null,r)},e.flushSync=function(e){var t=l.T,n=i.p;try{if(l.T=null,i.p=2,e)return e()}finally{l.T=t,i.p=n,i.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,i.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&i.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=d(n,t.crossOrigin),a=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?i.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:a,fetchPriority:o}):n===`script`&&i.d.X(e,{crossOrigin:r,integrity:a,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=d(t.as,t.crossOrigin);i.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??i.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=d(n,t.crossOrigin);i.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=d(t.as,t.crossOrigin);i.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else i.d.m(e)}},e.requestFormReset=function(e){i.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),m=o(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=p()})),h=o((e=>{var t=f(),n=u(),r=m();function i(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function a(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function o(e){for(var t=e,n=t;n&&!n.alternate;)t=n,t.flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function s(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function c(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function l(e){if(o(e)!==e)throw Error(i(188))}function d(e){var t=e.alternate;if(!t){if(t=o(e),t===null)throw Error(i(188));return t===e?e:null}for(var n=e,r=t;;){var a=n.return;if(a===null)break;var s=a.alternate;if(s===null){if(r=a.return,r!==null){n=r;continue}break}if(a.child===s.child){for(s=a.child;s;){if(s===n)return l(a),e;if(s===r)return l(a),t;s=s.sibling}throw Error(i(188))}if(n.return!==r.return)n=a,r=s;else{for(var c=!1,u=a.child;u;){if(u===n){c=!0,n=a,r=s;break}if(u===r){c=!0,r=a,n=s;break}u=u.sibling}if(!c){for(u=s.child;u;){if(u===n){c=!0,n=s,r=a;break}if(u===r){c=!0,r=s,n=a;break}u=u.sibling}if(!c)throw Error(i(189))}}if(n.alternate!==r)throw Error(i(190))}if(n.tag!==3)throw Error(i(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=p(e),t!==null)return t;e=e.sibling}return null}function h(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&h(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function g(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function _(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function v(e){var t=[null,null],n=g(e);return n===null||y(t,e,n.child,{foundSelf:!1}),t}function y(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&y(e,t,n.child,r))return!0;n=n.sibling}return!1}function b(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(i(559))}}var x=null,ee=null;function te(e,t,n){return e===n||e===t&&(x=e,!0)}function S(e,t,n){return e===n?(ee=e,!1):e===t&&(ee!==null&&(x=e),!0)}function C(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function ne(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var w=Object.assign,re=Symbol.for(`react.element`),ie=Symbol.for(`react.transitional.element`),ae=Symbol.for(`react.portal`),oe=Symbol.for(`react.fragment`),se=Symbol.for(`react.strict_mode`),ce=Symbol.for(`react.profiler`),le=Symbol.for(`react.consumer`),ue=Symbol.for(`react.context`),de=Symbol.for(`react.forward_ref`),fe=Symbol.for(`react.suspense`),pe=Symbol.for(`react.suspense_list`),me=Symbol.for(`react.memo`),he=Symbol.for(`react.lazy`),ge=Symbol.for(`react.activity`),_e=Symbol.for(`react.legacy_hidden`),ve=Symbol.for(`react.memo_cache_sentinel`),ye=Symbol.for(`react.view_transition`),be=Symbol.for(`react.recoverable`),xe=Symbol.iterator;function Se(e){return typeof e!=`object`||!e?null:(e=xe&&e[xe]||e[`@@iterator`],typeof e==`function`?e:null)}var Ce=Symbol.for(`react.client.reference`);function we(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===Ce?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case oe:return`Fragment`;case ce:return`Profiler`;case se:return`StrictMode`;case fe:return`Suspense`;case pe:return`SuspenseList`;case ge:return`Activity`;case ye:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case ae:return`Portal`;case ue:return e.displayName||`Context`;case le:return(e._context.displayName||`Context`)+`.Consumer`;case de:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``,e===``?`ForwardRef`:`ForwardRef(`+e+`)`);case me:return t=e.displayName||null,t===null?we(e.type)||`Memo`:t;case he:t=e._payload,e=e._init;try{return we(e(t))}catch{}}return null}var Te=Array.isArray,T=n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,E=r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Ee={pending:!1,data:null,method:null,action:null},De=[],Oe=-1;function ke(e){return{current:e}}function Ae(e){0>Oe||(e.current=De[Oe],De[Oe]=null,Oe--)}function D(e,t){Oe++,De[Oe]=e.current,e.current=t}var je=ke(null),Me=ke(null),Ne=ke(null),Pe=ke(null);function Fe(e,t){switch(D(Ne,t),D(Me,e),D(je,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?up(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=up(t),e=dp(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}Ae(je),D(je,e)}function Ie(){Ae(je),Ae(Me),Ae(Ne)}function Le(e){var t=e.memoizedState;t!==null&&(sh._currentValue=t.memoizedState,D(Pe,e)),t=je.current;var n=dp(t,e.type);t!==n&&(D(Me,e),D(je,n))}function Re(e){Me.current===e&&(Ae(je),Ae(Me)),Pe.current===e&&(Ae(Pe),sh._currentValue=Ee)}var ze,Be;function Ve(e){if(ze===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);ze=t&&t[1]||``,Be=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+ze+e+Be}var He=!1;function Ue(e,t){if(!e||He)return``;He=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{He=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?Ve(n):``}function We(e,t){switch(e.tag){case 26:case 27:case 5:return Ve(e.type);case 16:return Ve(`Lazy`);case 13:return e.child!==t&&t!==null?Ve(`Suspense Fallback`):Ve(`Suspense`);case 19:return Ve(`SuspenseList`);case 0:case 15:return Ue(e.type,!1);case 11:return Ue(e.type.render,!1);case 1:return Ue(e.type,!0);case 31:return Ve(`Activity`);case 30:return Ve(`ViewTransition`);default:return``}}function Ge(e){try{var t=``,n=null;do t+=We(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var Ke=Object.prototype.hasOwnProperty,qe=t.unstable_scheduleCallback,Je=t.unstable_cancelCallback,Ye=t.unstable_shouldYield,Xe=t.unstable_requestPaint,Ze=t.unstable_now,Qe=t.unstable_getCurrentPriorityLevel,$e=t.unstable_ImmediatePriority,et=t.unstable_UserBlockingPriority,tt=t.unstable_NormalPriority,nt=t.unstable_LowPriority,rt=t.unstable_IdlePriority,it=t.log,at=t.unstable_setDisableYieldValue,ot=null,O=null;function st(e){if(typeof it==`function`&&at(e),O&&typeof O.setStrictMode==`function`)try{O.setStrictMode(ot,e)}catch{}}var k=Math.clz32?Math.clz32:ut,ct=Math.log,lt=Math.LN2;function ut(e){return e>>>=0,e===0?32:31-(ct(e)/lt|0)|0}var dt=256,ft=262144,pt=4194304;function mt(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function ht(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a,s===0?o===0?n||(n=r&~e,n!==0&&(i=mt(n))):i=mt(o):i=mt(s)):(r=s&~a,r===0?(o&=s,o===0?n||(n=s&~e,n!==0&&(i=mt(n))):i=mt(o)):i=mt(r)),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function gt(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function _t(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-k(n),i=1<<r;t|=e[r],n&=~i}return t}function vt(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function yt(){var e=pt;return pt<<=1,!(pt&62914560)&&(pt=4194304),e}function bt(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function xt(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function St(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-k(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&Ct(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function Ct(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-k(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function wt(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-k(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function Tt(e,t){var n=t&-t;return n=n&42?1:Et(n),(n&(e.suspendedLanes|t))===0?n:0}function Et(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function Dt(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function Ot(){var e=E.p;return e===0?(e=window.event,e===void 0?32:Ch(e.type)):e}function kt(e,t){var n=E.p;try{return E.p=e,t()}finally{E.p=n}}var At=Math.random().toString(36).slice(2),jt=`__reactFiber$`+At,Mt=`__reactProps$`+At,Nt=`__reactContainer$`+At,Pt=`__reactEvents$`+At,Ft=`__reactListeners$`+At,It=`__reactHandles$`+At,Lt=`__reactResources$`+At,Rt=`__reactMarker$`+At,zt=`__reactLoad$`+At;function Bt(e){delete e[jt],delete e[Mt],delete e[Ft],delete e[It]}function Vt(e){var t;if(t=e[jt])return t;for(var n=e.parentNode;n;){if(t=n[Nt]||n[jt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=fm(e);e!==null;){if(n=e[jt])return n;e=fm(e)}return t}e=n,n=e.parentNode}return null}function Ht(e){if(e=e[jt]||e[Nt]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function Ut(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(i(33))}function Wt(e){var t=e[Lt];return t||=e[Lt]={hoistableStyles:new Map,hoistableScripts:new Map}}function A(e){e[Rt]=!0}function Gt(e){e[zt]=void 0}var Kt=new Set,qt={};function Jt(e,t){Yt(e,t),Yt(e+`Capture`,t)}function Yt(e,t){for(qt[e]=t,e=0;e<t.length;e++)Kt.add(t[e])}var Xt=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),Zt={},Qt={};function $t(e){return Ke.call(Qt,e)?!0:Ke.call(Zt,e)?!1:Xt.test(e)?Qt[e]=!0:(Zt[e]=!0,!1)}var j=!1;function en(){var e=j;return j=!1,e}function tn(e,t,n){if($t(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function nn(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function rn(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function an(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function on(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function sn(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function cn(e){if(!e._valueTracker){var t=on(e)?`checked`:`value`;e._valueTracker=sn(e,t,``+e[t])}}function ln(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=on(e)?e.checked?`true`:`false`:e.value),e=r,e!==n&&(t.setValue(e),!0)}var un=/[\n"\\]/g;function dn(e){return e.replace(un,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function fn(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+an(t)):e.value!==``+an(t)&&(e.value=``+an(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):mn(e,an(n)):o===`number`&&e.value==t?mn(e,an(e.value)):mn(e,an(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+an(s):e.removeAttribute(`name`)}function pn(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){cn(e);return}n=n==null?``:``+an(n),t=t==null?n:``+an(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),cn(e)}function mn(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function hn(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+an(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function gn(e,t,n){t!=null&&(t=``+an(t),t!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+an(n)}function _n(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(i(92));if(Te(r)){if(1<r.length)throw Error(i(93));r=r[0]}n=r}n??=``,t=n}n=an(t),e.defaultValue=n,r=e.textContent,r===n&&r!==``&&r!==null&&(e.value=r),cn(e)}function vn(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var yn=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function bn(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||yn.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function xn(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(i(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,j=!0);for(var a in t)r=t[a],t.hasOwnProperty(a)&&n[a]!==r&&(bn(e,a,r),j=!0)}else for(var o in t)t.hasOwnProperty(o)&&bn(e,o,t[o])}function Sn(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var Cn=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),wn=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Tn(e){return wn.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function En(){}var Dn=null;function On(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var kn=null,An=null;function jn(e){var t=Ht(e);if(t&&(e=t.stateNode)){var n=e[Mt]||null;switch(e=t.stateNode,t.type){case`input`:if(fn(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+dn(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var a=r[Mt]||null;if(!a)throw Error(i(90));fn(r,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name)}}for(t=0;t<n.length;t++)r=n[t],r.form===e.form&&ln(r)}break;case`textarea`:gn(e,n.value,n.defaultValue);break;case`select`:t=n.value,t!=null&&hn(e,!!n.multiple,t,!1)}}}var Mn=!1;function Nn(e,t,n){if(Mn)return e(t,n);Mn=!0;try{return e(t)}finally{if(Mn=!1,(kn!==null||An!==null)&&(zd(),kn&&(t=kn,e=An,An=kn=null,jn(t),e)))for(t=0;t<e.length;t++)jn(e[t])}}function Pn(e,t){var n=e.stateNode;if(n===null)return null;var r=n[Mt]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(i(231,t,typeof n));return n}var Fn=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,In=!1;if(Fn)try{var Ln={};Object.defineProperty(Ln,"passive",{get:function(){In=!0}}),window.addEventListener(`test`,Ln,Ln),window.removeEventListener(`test`,Ln,Ln)}catch{In=!1}var Rn=null,zn=null,Bn=null;function Vn(){if(Bn)return Bn;var e,t=zn,n=t.length,r,i=`value`in Rn?Rn.value:Rn.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return Bn=i.slice(e,1<r?1-r:void 0)}function Hn(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Un(){return!0}function Wn(){return!1}function Gn(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?Un:Wn,this.isPropagationStopped=Wn,this}return w(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=Un)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=Un)},persist:function(){},isPersistent:Un}),t}var Kn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},qn=Gn(Kn),Jn=w({},Kn,{view:0,detail:0}),Yn=Gn(Jn),Xn,Zn,Qn,$n=w({},Jn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ur,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==Qn&&(Qn&&e.type===`mousemove`?(Xn=e.screenX-Qn.screenX,Zn=e.screenY-Qn.screenY):Zn=Xn=0,Qn=e),Xn)},movementY:function(e){return`movementY`in e?e.movementY:Zn}}),er=Gn($n),tr=Gn(w({},$n,{dataTransfer:0})),nr=Gn(w({},Jn,{relatedTarget:0})),rr=Gn(w({},Kn,{animationName:0,elapsedTime:0,pseudoElement:0})),ir=Gn(w({},Kn,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),ar=Gn(w({},Kn,{data:0})),or={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},sr={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},cr={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function lr(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=cr[e])?!!t[e]:!1}function ur(){return lr}var dr=Gn(w({},Jn,{key:function(e){if(e.key){var t=or[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=Hn(e),e===13?`Enter`:String.fromCharCode(e)):e.type===`keydown`||e.type===`keyup`?sr[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ur,charCode:function(e){return e.type===`keypress`?Hn(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?Hn(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),fr=Gn(w({},$n,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),pr=Gn(w({},Kn,{submitter:0})),mr=Gn(w({},Jn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ur})),M=Gn(w({},Kn,{propertyName:0,elapsedTime:0,pseudoElement:0})),hr=Gn(w({},$n,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),gr=Gn(w({},Kn,{newState:0,oldState:0,source:0})),_r=[9,13,27,32],vr=Fn&&`CompositionEvent`in window,yr=null;Fn&&`documentMode`in document&&(yr=document.documentMode);var br=Fn&&`TextEvent`in window&&!yr,xr=Fn&&(!vr||yr&&8<yr&&11>=yr),Sr=` `,Cr=!1;function wr(e,t){switch(e){case`keyup`:return _r.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function Tr(e){return e=e.detail,typeof e==`object`&&`data`in e?e.data:null}var Er=!1;function Dr(e,t){switch(e){case`compositionend`:return Tr(t);case`keypress`:return t.which===32?(Cr=!0,Sr):null;case`textInput`:return e=t.data,e===Sr&&Cr?null:e;default:return null}}function Or(e,t){if(Er)return e===`compositionend`||!vr&&wr(e,t)?(e=Vn(),Bn=zn=Rn=null,Er=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return xr&&t.locale!==`ko`?null:t.data;default:return null}}var kr={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Ar(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!kr[e.type]:t===`textarea`}function jr(e,t,n,r){kn?An?An.push(r):An=[r]:kn=r,t=Jf(t,`onChange`),0<t.length&&(n=new qn(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var Mr=null,Nr=null;function Pr(e){Vf(e,0)}function Fr(e){if(ln(Ut(e)))return e}function Ir(e,t){if(e===`change`)return t}var Lr=!1;if(Fn){var Rr;if(Fn){var zr=`oninput`in document;if(!zr){var Br=document.createElement(`div`);Br.setAttribute(`oninput`,`return;`),zr=typeof Br.oninput==`function`}Rr=zr}else Rr=!1;Lr=Rr&&(!document.documentMode||9<document.documentMode)}function Vr(){Mr&&(Mr.detachEvent(`onpropertychange`,Hr),Nr=Mr=null)}function Hr(e){if(e.propertyName===`value`&&Fr(Nr)){var t=[];jr(t,Nr,e,On(e)),Nn(Pr,t)}}function Ur(e,t,n){e===`focusin`?(Vr(),Mr=t,Nr=n,Mr.attachEvent(`onpropertychange`,Hr)):e===`focusout`&&Vr()}function Wr(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return Fr(Nr)}function Gr(e,t){if(e===`click`)return Fr(t)}function Kr(e,t){if(e===`input`||e===`change`)return Fr(t)}function qr(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t}var Jr=typeof Object.is==`function`?Object.is:qr;function Yr(e,t){if(Jr(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!Ke.call(t,i)||!Jr(e[i],t[i]))return!1}return!0}function Xr(e){if(e||=typeof document<`u`?document:void 0,e===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function Zr(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Qr(e,t){var n=Zr(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=Zr(n)}}function $r(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?$r(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function ei(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=Xr(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=Xr(e.document)}return t}function ti(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var ni=Fn&&`documentMode`in document&&11>=document.documentMode,ri=null,ii=null,ai=null,oi=!1;function si(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;oi||ri==null||ri!==Xr(r)||(r=ri,`selectionStart`in r&&ti(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),ai&&Yr(ai,r)||(ai=r,r=Jf(ii,`onSelect`),0<r.length&&(t=new qn(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=ri)))}function ci(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var li={animationend:ci(`Animation`,`AnimationEnd`),animationiteration:ci(`Animation`,`AnimationIteration`),animationstart:ci(`Animation`,`AnimationStart`),transitionrun:ci(`Transition`,`TransitionRun`),transitionstart:ci(`Transition`,`TransitionStart`),transitioncancel:ci(`Transition`,`TransitionCancel`),transitionend:ci(`Transition`,`TransitionEnd`)},ui={},di={};Fn&&(di=document.createElement(`div`).style,`AnimationEvent`in window||(delete li.animationend.animation,delete li.animationiteration.animation,delete li.animationstart.animation),`TransitionEvent`in window||delete li.transitionend.transition);function fi(e){if(ui[e])return ui[e];if(!li[e])return e;var t=li[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in di)return ui[e]=t[n];return e}var pi=fi(`animationend`),mi=fi(`animationiteration`),hi=fi(`animationstart`),gi=fi(`transitionrun`),_i=fi(`transitionstart`),vi=fi(`transitioncancel`),yi=fi(`transitionend`),bi=new Map,xi=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);xi.push(`scrollEnd`);function Si(e,t){bi.set(e,t),Jt(t,[e])}var Ci=0;function wi(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=bd.identifierPrefix;var n=Ci++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function Ti(e){if(e==null||typeof e==`string`)return e;var t=null,n=Od;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function Ei(e,t){return e=Ti(e),t=Ti(t),t==null?e===`auto`?null:e:t===`auto`?null:t}var Di=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},Oi=[],ki=0,Ai=0;function ji(){for(var e=ki,t=Ai=ki=0;t<e;){var n=Oi[t];Oi[t++]=null;var r=Oi[t];Oi[t++]=null;var i=Oi[t];Oi[t++]=null;var a=Oi[t];if(Oi[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&Fi(n,i,a)}}function Mi(e,t,n,r){Oi[ki++]=e,Oi[ki++]=t,Oi[ki++]=n,Oi[ki++]=r,Ai|=r,e.lanes|=r,e=e.alternate,e!==null&&(e.lanes|=r)}function Ni(e,t,n,r){return Mi(e,t,n,r),Ii(e)}function Pi(e,t){return Mi(e,null,null,t),Ii(e)}function Fi(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,r=a.alternate,r!==null&&(r.childLanes|=n),a.tag===22&&(e=a.stateNode,e===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-k(n),e=a.hiddenUpdates,r=e[i],r===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function Ii(e){if(50<kd)throw kd=0,Ad=null,Error(i(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var Li={};function Ri(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function zi(e,t,n,r){return new Ri(e,t,n,r)}function Bi(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Vi(e,t){var n=e.alternate;return n===null?(n=zi(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function Hi(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function Ui(e,t,n,r,a,o){var s=0;if(r=e,typeof r==`function`)Bi(r)&&(s=1);else if(typeof r==`string`)s=qm(e,n,je.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case ge:return e=zi(31,n,t,a),e.elementType=ge,e.lanes=o,e;case oe:return Wi(n.children,a,o,t);case se:s=8,a|=24;break;case ce:return e=zi(12,n,t,a|2),e.elementType=ce,e.lanes=o,e;case fe:return e=zi(13,n,t,a),e.elementType=fe,e.lanes=o,e;case pe:return e=zi(19,n,t,a),e.elementType=pe,e.lanes=o,e;case _e:case ye:return e=a|32,e=zi(30,n,t,e),e.elementType=ye,e.lanes=o,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case ue:s=10;break e;case le:s=9;break e;case de:s=11;break e;case me:s=14;break e;case he:s=16,r=null;break e}s=29,n=Error(i(130,e===null?`null`:typeof e,``)),r=null}return t=zi(s,n,t,a),t.elementType=e,t.type=r,t.lanes=o,t}function Wi(e,t,n,r){return e=zi(7,e,r,t),e.lanes=n,e}function Gi(e,t,n){return e=zi(6,e,null,t),e.lanes=n,e}function Ki(e){var t=zi(18,null,null,0);return t.stateNode=e,t}function qi(e,t,n){return t=zi(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var Ji=new WeakMap;function Yi(e,t){if(typeof e==`object`&&e){var n=Ji.get(e);return n===void 0?(t={value:e,source:t,stack:Ge(t)},Ji.set(e,t),t):n}return{value:e,source:t,stack:Ge(t)}}var Xi=[],Zi=0,Qi=null,$i=0,ea=[],ta=0,na=null,ra=1,ia=``;function aa(e,t){Xi[Zi++]=$i,Xi[Zi++]=Qi,Qi=e,$i=t}function oa(e,t,n){ea[ta++]=ra,ea[ta++]=ia,ea[ta++]=na,na=e;var r=ra;e=ia;var i=32-k(r)-1;r&=~(1<<i),n+=1;var a=32-k(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,ra=1<<32-k(t)+i|n<<i|r,ia=a+e}else ra=1<<a|n<<i|r,ia=e}function sa(e){e.return!==null&&(aa(e,1),oa(e,1,0))}function ca(e){for(;e===Qi;)Qi=Xi[--Zi],Xi[Zi]=null,$i=Xi[--Zi],Xi[Zi]=null;for(;e===na;)na=ea[--ta],ea[ta]=null,ia=ea[--ta],ea[ta]=null,ra=ea[--ta],ea[ta]=null}function la(e,t){ea[ta++]=ra,ea[ta++]=ia,ea[ta++]=na,ra=t.id,ia=t.overflow,na=e}var ua=null,N=null,P=!1,da=null,fa=!1,pa=Error(i(519));function ma(e){throw ba(Yi(Error(i(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),pa}function ha(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[jt]=e,t[Mt]=r,n){case`dialog`:Q(`cancel`,t),Q(`close`,t);break;case`iframe`:case`object`:case`embed`:Q(`load`,t);break;case`video`:case`audio`:for(n=0;n<zf.length;n++)Q(zf[n],t);break;case`source`:Q(`error`,t);break;case`img`:case`image`:case`link`:Q(`error`,t),Q(`load`,t);break;case`details`:Q(`toggle`,t);break;case`input`:Q(`invalid`,t),pn(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Q(`invalid`,t);break;case`textarea`:Q(`invalid`,t),_n(t,r.value,r.defaultValue,r.children)}n=r.children,typeof n!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||ep(t.textContent,n)?(r.popover!=null&&(Q(`beforetoggle`,t),Q(`toggle`,t)),r.onScroll!=null&&Q(`scroll`,t),r.onScrollEnd!=null&&Q(`scrollend`,t),r.onClick!=null&&(t.onclick=En),t=!0):t=!1,t||ma(e,!0)}function ga(e){for(ua=e.return;ua;)switch(ua.tag){case 5:case 31:case 13:fa=!1;return;case 27:case 3:fa=!0;return;default:ua=ua.return}}function _a(e){if(e!==ua)return!1;if(!P)return ga(e),P=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||pp(e.type,e.memoizedProps)),n=!n),n&&N&&ma(e),ga(e),t===13){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));N=dm(e)}else if(t===31){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));N=dm(e)}else t===27?(t=N,Sp(e.type)?(e=um,um=null,N=e):N=t):N=ua?lm(e.stateNode.nextSibling):null;return!0}function va(){N=ua=null,P=!1}function ya(){var e=da;return e!==null&&(pd===null?pd=e:pd.push.apply(pd,e),da=null),e}function ba(e){da===null?da=[e]:da.push(e)}var xa=ke(null),Sa=null,Ca=null;function wa(e,t,n){D(xa,t._currentValue),t._currentValue=n}function Ta(e){e._currentValue=xa.current,Ae(xa)}function Ea(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function Da(e,t,n,r){var a=e.child;for(a!==null&&(a.return=e);a!==null;){var o=a.dependencies;if(o!==null){var s=a.child;o=o.firstContext;e:for(;o!==null;){var c=o;o=a;for(var l=0;l<t.length;l++)if(c.context===t[l]){o.lanes|=n,c=o.alternate,c!==null&&(c.lanes|=n),Ea(o.return,n,e),r||(s=null);break e}o=c.next}}else if(a.tag===18){if(s=a.return,s===null)throw Error(i(341));s.lanes|=n,o=s.alternate,o!==null&&(o.lanes|=n),Ea(s,n,e),s=null}else a.tag===13&&a.memoizedState!==null&&a.memoizedState.dehydrated===null?(a.lanes|=n,s=a.alternate,s!==null&&(s.lanes|=n),Ea(a.return,n,e),s=a.child,s=s===null?null:s.sibling):s=a.child;if(s!==null)s.return=a;else for(s=a;s!==null;){if(s===e){s=null;break}if(a=s.sibling,a!==null){a.return=s.return,s=a;break}s=s.return}a=s}}function Oa(e,t,n,r){e=null;for(var a=t,o=!1;a!==null;){if(!o){if(a.flags&524288)o=!0;else if(a.flags&262144)break}if(a.tag===10){var s=a.alternate;if(s===null)throw Error(i(387));if(s=s.memoizedProps,s!==null){var c=a.type;Jr(a.pendingProps.value,s.value)||(e===null?e=[c]:e.push(c))}}else if(a===Pe.current){if(s=a.alternate,s===null)throw Error(i(387));s.memoizedState.memoizedState!==a.memoizedState.memoizedState&&(e===null?e=[sh]:e.push(sh))}a=a.return}return e!==null&&Da(t,e,n,r),t.flags|=262144,e!==null}function ka(e){for(e=e.firstContext;e!==null;){if(!Jr(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Aa(e){Sa=e,Ca=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function ja(e){return Na(Sa,e)}function Ma(e,t){return Sa===null&&Aa(e),Na(e,t)}function Na(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},Ca===null){if(e===null)throw Error(i(308));Ca=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else Ca=Ca.next=t;return n}var Pa=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},Fa=t.unstable_scheduleCallback,Ia=t.unstable_NormalPriority,F={$$typeof:ue,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function La(){return{controller:new Pa,data:new Map,refCount:0}}function Ra(e){e.refCount--,e.refCount===0&&Fa(Ia,function(){e.controller.abort()})}function za(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var Ba=null;function Va(e){var t=e.transitionTypes;return e.transitionTypes=null,t}var Ha=null,Ua=0,Wa=0,Ga=null;function Ka(e,t){if(Ha===null){var n=Ha=[];Ua=0,Wa=Pf(),Ga={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return Ua++,t.then(qa,qa),t}function qa(){if(--Ua===0&&(Ba=null,Ha!==null)){Ga!==null&&(Ga.status=`fulfilled`);var e=Ha;Ha=null,Wa=0,Ga=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function Ja(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var Ya=T.S;T.S=function(e,t){if(gd=Ze(),typeof t==`object`&&t&&typeof t.then==`function`&&Ka(e,t),Ba!==null)for(var n=bf;n!==null;)za(n,Ba),n=n.next;if(n=e.types,n!==null){for(var r=bf;r!==null;)za(r,n),r=r.next;if(Wa!==0){r=Ba,r===null&&(r=Ba=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}Ya!==null&&Ya(e,t)};var Xa=ke(null);function Za(){var e=Xa.current;return e===null?G.pooledCache:e}function Qa(e,t){t===null?D(Xa,Xa.current):D(Xa,t.pool)}function $a(){var e=Za();return e===null?null:{parent:F._currentValue,pool:e}}var eo=Error(i(460)),to=Error(i(474)),no=Error(i(542)),ro={then:function(){}};function io(e){return e=e.status,e===`fulfilled`||e===`rejected`}function ao(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(En,En),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,lo(e),e===void 0&&!(`reason`in t)?Error(i(600)):e;default:if(typeof t.status==`string`)t.then(En,En);else{if(e=G,e!==null&&100<e.shellSuspendCounter)throw Error(i(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,lo(e),e}throw so=t,eo}}function oo(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(so=e,eo):e}}var so=null;function co(){if(so===null)throw Error(i(459));var e=so;return so=null,e}function lo(e){if(e===eo||e===no)throw Error(i(483))}var uo=null,fo=0;function po(e){var t=fo;return fo+=1,uo===null&&(uo=[]),ao(uo,e,t)}function mo(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function ho(e,t){throw t.$$typeof===re?Error(i(525)):(e=Object.prototype.toString.call(t),Error(i(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function go(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function a(e,t){return e=Vi(e,t),e.index=0,e.sibling=null,e}function o(t,n,r){return t.index=r,e?(r=t.alternate,r===null?(t.flags|=0x8000002,n):(r=r.index,r<n?(t.flags|=2,n):r)):(t.flags|=1048576,n)}function s(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=Gi(n,e.mode,r),t.return=e,t):(t=a(t,n),t.return=e,t)}function l(e,t,n,r){var i=n.type;return i===oe?(e=d(e,t,n.props.children,r,n.key),mo(e,n),e):t!==null&&(t.elementType===i||typeof i==`object`&&i&&i.$$typeof===he&&oo(i)===t.type)?(t=a(t,n.props),mo(t,n),t.return=e,t):(t=Ui(n.type,n.key,n.props,null,e.mode,r),mo(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=qi(n,e.mode,r),t.return=e,t):(t=a(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,i){return t===null||t.tag!==7?(t=Wi(n,e.mode,r,i),t.return=e,t):(t=a(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=Gi(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case ie:return n=Ui(t.type,t.key,t.props,null,e.mode,n),mo(n,t),n.return=e,n;case ae:return t=qi(t,e.mode,n),t.return=e,t;case he:return t=oo(t),f(e,t,n)}if(Te(t)||Se(t))return t=Wi(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,po(t),n);if(t.$$typeof===ue)return f(e,Ma(e,t),n);ho(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case ie:return n.key===i?l(e,t,n,r):null;case ae:return n.key===i?u(e,t,n,r):null;case he:return n=oo(n),p(e,t,n,r)}if(Te(n)||Se(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,po(n),r);if(n.$$typeof===ue)return p(e,t,Ma(e,n),r);ho(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case ie:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case ae:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case he:return r=oo(r),m(e,t,n,r,i)}if(Te(r)||Se(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,po(r),i);if(r.$$typeof===ue)return m(e,t,n,Ma(t,r),i);ho(t,r)}return null}function h(i,a,s,c){for(var l=null,u=null,d=a,h=a=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),a=o(_,a,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),P&&aa(i,h),l;if(d===null){for(;h<s.length;h++)d=f(i,s[h],c),d!==null&&(a=o(d,a,h),u===null?l=d:u.sibling=d,u=d);return P&&aa(i,h),l}for(d=r(d);h<s.length;h++)g=m(d,i,h,s[h],c),g!==null&&(e&&(_=g.alternate,_!==null&&d.delete(_.key===null?h:_.key)),a=o(g,a,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),P&&aa(i,h),l}function g(a,s,c,l){if(c==null)throw Error(i(151));for(var u=null,d=null,h=s,g=s=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(a,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(a,h),s=o(y,s,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(a,h),P&&aa(a,g),u;if(h===null){for(;!v.done;g++,v=c.next())v=f(a,v.value,l),v!==null&&(s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return P&&aa(a,g),u}for(h=r(h);!v.done;g++,v=c.next())v=m(h,a,g,v.value,l),v!==null&&(e&&(_=v.alternate,_!==null&&h.delete(_.key===null?g:_.key)),s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(a,e)}),P&&aa(a,g),u}function _(e,r,o,c){if(typeof o==`object`&&o&&o.type===oe&&o.key===null&&o.props.ref===void 0&&(o=o.props.children),typeof o==`object`&&o){switch(o.$$typeof){case ie:e:{for(var l=o.key;r!==null;){if(r.key===l){if(l=o.type,l===oe){if(r.tag===7){n(e,r.sibling),c=a(r,o.props.children),mo(c,o),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===he&&oo(l)===r.type){n(e,r.sibling),c=a(r,o.props),mo(c,o),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}o.type===oe?(c=Wi(o.props.children,e.mode,c,o.key),mo(c,o),c.return=e,e=c):(c=Ui(o.type,o.key,o.props,null,e.mode,c),mo(c,o),c.return=e,e=c)}return s(e);case ae:e:{for(l=o.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===o.containerInfo&&r.stateNode.implementation===o.implementation){n(e,r.sibling),c=a(r,o.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=qi(o,e.mode,c),c.return=e,e=c}return s(e);case he:return o=oo(o),_(e,r,o,c)}if(Te(o))return h(e,r,o,c);if(Se(o)){if(l=Se(o),typeof l!=`function`)throw Error(i(150));return o=l.call(o),g(e,r,o,c)}if(typeof o.then==`function`)return _(e,r,po(o),c);if(o.$$typeof===ue)return _(e,r,Ma(e,o),c);ho(e,o)}return typeof o==`string`&&o!==``||typeof o==`number`||typeof o==`bigint`?(o=``+o,r!==null&&r.tag===6?(n(e,r.sibling),c=a(r,o),c.return=e,e=c):(n(e,r),c=Gi(o,e.mode,c),c.return=e,e=c),s(e)):n(e,r)}return function(e,t,n,r){try{fo=0;var i=_(e,t,n,r);return uo=null,i}catch(t){if(t===eo||t===no)throw t;var a=zi(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var _o=go(!0),vo=go(!1),yo=!1;function bo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function xo(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function So(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Co(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,W&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=Ii(e),Fi(e,null,n),t}return Mi(e,r,t,n),Ii(e)}function wo(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wt(e,n)}}function To(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var Eo=!1;function Do(){if(Eo){var e=Ga;if(e!==null)throw e}}function Oo(e,t,n,r){Eo=!1;var i=e.updateQueue;yo=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,s=u.lastBaseUpdate,s!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(q&f)===f:(r&f)===f){f!==0&&f===Wa&&(Eo=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(m=h.payload,typeof m==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,f=typeof m==`function`?m.call(g,d,f):m,f==null)break e;d=w({},d,f);break e;case 2:yo=!0}}f=s.callback,f!==null&&(e.flags|=64,p&&(e.flags|=8192),p=i.callbacks,p===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if(s=s.next,s===null){if(s=i.shared.pending,s===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),sd|=o,e.lanes=o,e.memoizedState=d}}function ko(e,t){if(typeof e!=`function`)throw Error(i(191,e));e.call(t)}function Ao(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)ko(n[e],t)}var jo=ke(null),Mo=ke(0);function No(e,t){e=od,D(Mo,e),D(jo,t),od=e|t.baseLanes}function Po(){D(Mo,od),D(jo,jo.current)}function Fo(){od=Mo.current,Ae(jo),Ae(Mo)}var Io=ke(null),Lo=null;function Ro(e){var t=e.alternate;D(Uo,Uo.current&1),D(Io,e),Lo===null&&(t===null||jo.current!==null||t.memoizedState!==null)&&(Lo=e)}function zo(e){D(Uo,Uo.current),D(Io,e),Lo===null&&(Lo=e)}function Bo(e){e.tag===22?(D(Uo,Uo.current),D(Io,e),Lo===null&&(Lo=e)):Vo()}function Vo(){D(Uo,Uo.current),D(Io,Io.current)}function Ho(e){Ae(Io),Lo===e&&(Lo=null),Ae(Uo)}var Uo=ke(0);function Wo(e,t){D(Io,Io.current),D(Uo,t)}function Go(e){Ae(Uo),Ae(Io),Lo===e&&(Lo=null)}function Ko(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||om(n)||sm(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var qo=0,I=null,L=null,R=null,Jo=!1,Yo=!1,Xo=!1,Zo=0,Qo=0,$o=null,es=0;function z(){throw Error(i(321))}function ts(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Jr(e[n],t[n]))return!1;return!0}function ns(e,t,n,r,i,a){return qo=a,I=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,T.H=e===null||e.memoizedState===null?vc:yc,Xo=!1,a=n(r,i),Xo=!1,Yo&&(a=is(t,n,r,i)),rs(e),a}function rs(e){T.H=_c;var t=L!==null&&L.next!==null;if(qo=0,R=L=I=null,Jo=!1,Qo=0,$o=null,t)throw Error(i(300));e===null||Ic||(e=e.dependencies,e!==null&&ka(e)&&(Ic=!0))}function is(e,t,n,r){I=e;var a=0;do{if(Yo&&($o=null),Qo=0,Yo=!1,25<=a)throw Error(i(301));if(a+=1,R=L=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}T.H=bc,o=t(n,r)}while(Yo);return o}function as(){var e=T.H,t=e.useState()[0];return t=typeof t.then==`function`?ds(t):t,e=e.useState()[0],(L===null?null:L.memoizedState)!==e&&(I.flags|=1024),t}function os(){var e=Zo!==0;return Zo=0,e}function ss(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function cs(e){if(Jo){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}Jo=!1}qo=0,R=L=I=null,Yo=!1,Qo=Zo=0,$o=null}function ls(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return R===null?I.memoizedState=R=e:R=R.next=e,R}function B(){if(L===null){var e=I.alternate;e=e===null?null:e.memoizedState}else e=L.next;var t=R===null?I.memoizedState:R.next;if(t!==null)R=t,L=e;else{if(e===null)throw I.alternate===null?Error(i(467)):Error(i(310));L=e,e={memoizedState:L.memoizedState,baseState:L.baseState,baseQueue:L.baseQueue,queue:L.queue,next:null},R===null?I.memoizedState=R=e:R=R.next=e}return R}function us(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function ds(e){var t=Qo;return Qo+=1,$o===null&&($o=[]),e=ao($o,e,t),t=I,(R===null?t.memoizedState:R.next)===null&&(t=t.alternate,T.H=t===null||t.memoizedState===null?vc:yc),e}function fs(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return ds(e);if(e.$$typeof===be)return;if(e.$$typeof===ue)return ja(e)}throw Error(i(438,String(e)))}function ps(e){var t=null,n=I.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=I.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})))}if(t??={data:[],index:0},n===null&&(n=us(),I.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=ve;return t.index++,n}function ms(e,t){return typeof t==`function`?t(e):t}function hs(e){return gs(B(),L,e)}function gs(e,t,n){var r=e.queue;if(r===null)throw Error(i(311));r.lastRenderedReducer=n;var a=e.baseQueue,o=r.pending;if(o!==null){if(a!==null){var s=a.next;a.next=o.next,o.next=s}t.baseQueue=a=o,r.pending=null}if(o=e.baseState,a===null)e.memoizedState=o;else{t=a.next;var c=s=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(qo&f)===f:(q&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===Wa&&(d=!0);else if((qo&p)===p){u=u.next,p===Wa&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,s=o):l=l.next=f,I.lanes|=p,sd|=p;f=u.action,Xo&&n(o,f),o=u.hasEagerState?u.eagerState:n(o,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,s=o):l=l.next=p,I.lanes|=f,sd|=f;u=u.next}while(u!==null&&u!==t);if(l===null?s=o:l.next=c,!Jr(o,e.memoizedState)&&(Ic=!0,d&&(n=Ga,n!==null)))throw n;e.memoizedState=o,e.baseState=s,e.baseQueue=l,r.lastRenderedState=o}return a===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function _s(e){var t=B(),n=t.queue;if(n===null)throw Error(i(311));n.lastRenderedReducer=e;var r=n.dispatch,a=n.pending,o=t.memoizedState;if(a!==null){n.pending=null;var s=a=a.next;do o=e(o,s.action),s=s.next;while(s!==a);Jr(o,t.memoizedState)||(Ic=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,r]}function vs(e,t,n){var r=I,a=B(),o=P;if(o){if(n===void 0)throw Error(i(407));n=n()}else n=t();var s=!Jr((L||a).memoizedState,n);if(s&&(a.memoizedState=n,Ic=!0),a=a.queue,Us(xs.bind(null,r,a,e),[e]),e=a.getSnapshot!==t||s||R!==null&&!!(R.memoizedState.tag&1),Rs(e?9:8,{destroy:void 0},bs.bind(null,r,a,n,t),null),e){if(r.flags|=2048,G===null)throw Error(i(349));o||qo&127||ys(r,t,n)}return n}function ys(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=I.updateQueue,t===null?(t=us(),I.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function bs(e,t,n,r){t.value=n,t.getSnapshot=r,Ss(t)&&Cs(e)}function xs(e,t,n){return n(function(){Ss(t)&&Cs(e)})}function Ss(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Jr(e,n)}catch{return!0}}function Cs(e){var t=Pi(e,2);t!==null&&Pd(t,e,2)}function ws(e){var t=ls();if(typeof e==`function`){var n=e;if(e=n(),Xo){st(!0);try{n()}finally{st(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ms,lastRenderedState:e},t}function Ts(e,t,n,r){return e.baseState=n,gs(e,L,typeof r==`function`?r:ms)}function Es(e,t,n,r,a){if(mc(e))throw Error(i(485));if(e=t.action,e!==null){var o={payload:a,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){o.listeners.push(e)}};T.T===null?o.isTransition=!1:n(!0),r(o),n=t.pending,n===null?(o.next=t.pending=o,Ds(t,o)):(o.next=n.next,t.pending=n.next=o)}}function Ds(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=T.T,o={};o.types=a===null?null:a.types,T.T=o;try{var s=n(i,r),c=T.S;c!==null&&c(o,s),Os(e,t,s)}catch(n){As(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),T.T=a}}else try{a=n(i,r),Os(e,t,a)}catch(n){As(e,t,n)}}function Os(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){ks(e,t,n)},function(n){return As(e,t,n)}):ks(e,t,n)}function ks(e,t,n){t.status=`fulfilled`,t.value=n,js(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,Ds(e,n)))}function As(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,js(t),t=t.next;while(t!==r)}e.action=null}function js(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function Ms(e,t){return t}function Ns(e,t){if(P){var n=G.formState;if(n!==null){e:{var r=I;if(P){if(N){t:{for(var i=N,a=fa;i.nodeType!==8;)if(!a||(i=lm(i.nextSibling),i===null)){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){N=lm(i.nextSibling),r=i.data===`F!`;break e}}ma(r)}r=!1}r&&(t=n[0])}}return n=ls(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ms,lastRenderedState:t},n.queue=r,n=dc.bind(null,I,r),r.dispatch=n,r=ws(!1),a=pc.bind(null,I,!1,r.queue),r=ls(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=Es.bind(null,I,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function Ps(e){return Fs(B(),L,e)}function Fs(e,t,n){if(t=gs(e,t,Ms)[0],e=hs(ms)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=ds(t)}catch(e){throw e===eo?no:e}else r=t;t=B();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(I.flags|=2048,Rs(9,{destroy:void 0},Is.bind(null,i,n),null)),[r,a,e]}function Is(e,t){e.action=t}function Ls(e){var t=B(),n=L;if(n!==null)return Fs(t,n,e);B(),t=t.memoizedState,n=B();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function Rs(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},t=I.updateQueue,t===null&&(t=us(),I.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function zs(){return B().memoizedState}function Bs(e,t,n,r){var i=ls();I.flags|=e,i.memoizedState=Rs(1|t,{destroy:void 0},n,r===void 0?null:r)}function Vs(e,t,n,r){var i=B();r=r===void 0?null:r;var a=i.memoizedState.inst;L!==null&&r!==null&&ts(r,L.memoizedState.deps)?i.memoizedState=Rs(t,a,n,r):(I.flags|=e,i.memoizedState=Rs(1|t,a,n,r))}function Hs(e,t){Bs(8390656,8,e,t)}function Us(e,t){Vs(2048,8,e,t)}function Ws(e){I.flags|=4;var t=I.updateQueue;if(t===null)t=us(),I.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function Gs(e){var t=B().memoizedState;return Ws({ref:t,nextImpl:e}),function(){if(W&2)throw Error(i(440));return t.impl.apply(void 0,arguments)}}function Ks(e,t){return Vs(4,2,e,t)}function qs(e,t){return Vs(4,4,e,t)}function Js(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Ys(e,t,n){n=n==null?null:n.concat([e]),Vs(4,4,Js.bind(null,t,e),n)}function Xs(){}function Zs(e,t){var n=B();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&ts(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function Qs(e,t){var n=B();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&ts(t,r[1]))return r[0];if(r=e(),Xo){st(!0);try{e()}finally{st(!1)}}return n.memoizedState=[r,t],r}function $s(e,t,n){return n===void 0||qo&0x40000000&&!(q&261930)?e.memoizedState=t:(e.memoizedState=n,e=Md(),I.lanes|=e,sd|=e,n)}function ec(e,t,n,r){return Jr(n,t)?n:jo.current===null?!(qo&106)||qo&0x40000000&&!(q&261930)?(Ic=!0,e.memoizedState=n):(e=Md(),I.lanes|=e,sd|=e,t):(e=$s(e,n,r),Jr(e,t)||(Ic=!0),e)}function tc(e,t,n,r,i){var a=E.p;E.p=a!==0&&8>a?a:8;var o=T.T,s={};s.types=o===null?null:o.types,T.T=s,pc(e,!1,t,n);try{var c=i(),l=T.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?fc(e,t,Ja(c,r),jd(e)):fc(e,t,r,jd(e))}catch(n){fc(e,t,{then:function(){},status:`rejected`,reason:n},jd())}finally{E.p=a,o!==null&&s.types!==null&&(o.types=s.types),T.T=o}}function nc(){}function rc(e,t,n,r){if(e.tag!==5)throw Error(i(476));tc(e,ic(e).queue,t,Ee,n===null?nc:function(){return ac(e),n(r)})}function ic(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:Ee,baseState:Ee,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ms,lastRenderedState:Ee},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ms,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function ac(e){var t=ic(e);t.next===null&&(t=e.alternate.memoizedState),fc(e,t.next.queue,{},jd())}function oc(){return ja(sh)}function sc(){return B().memoizedState}function cc(){return B().memoizedState}function lc(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=jd();e=So(n);var r=Co(t,e,n);r!==null&&(Pd(r,t,n),wo(r,t,n)),t={cache:La()},e.payload=t;return}t=t.return}}function uc(e,t,n){var r=jd();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},mc(e)?hc(t,n):(n=Ni(e,t,n,r),n!==null&&(Pd(n,e,r),gc(n,t,r)))}function dc(e,t,n){fc(e,t,n,jd())}function fc(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(mc(e))hc(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,Jr(s,o))return Mi(e,t,i,0),G===null&&ji(),!1}catch{}if(n=Ni(e,t,i,r),n!==null)return Pd(n,e,r),gc(n,t,r),!0}return!1}function pc(e,t,n,r){if(r={lane:2,revertLane:Pf(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},mc(e)){if(t)throw Error(i(479))}else t=Ni(e,n,r,2),t!==null&&Pd(t,e,2)}function mc(e){var t=e.alternate;return e===I||t!==null&&t===I}function hc(e,t){Yo=Jo=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function gc(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,wt(e,n)}}var _c={readContext:ja,use:fs,useCallback:z,useContext:z,useEffect:z,useImperativeHandle:z,useLayoutEffect:z,useInsertionEffect:z,useMemo:z,useReducer:z,useRef:z,useState:z,useDebugValue:z,useDeferredValue:z,useTransition:z,useSyncExternalStore:z,useId:z,useHostTransitionStatus:z,useFormState:z,useActionState:z,useOptimistic:z,useMemoCache:z,useCacheRefresh:z,useEffectEvent:z},vc={readContext:ja,use:fs,useCallback:function(e,t){return ls().memoizedState=[e,t===void 0?null:t],e},useContext:ja,useEffect:Hs,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),Bs(4194308,4,Js.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Bs(4194308,4,e,t)},useInsertionEffect:function(e,t){Bs(4,2,e,t)},useMemo:function(e,t){var n=ls();t=t===void 0?null:t;var r=e();if(Xo){st(!0);try{e()}finally{st(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=ls();if(n!==void 0){var i=n(t);if(Xo){st(!0);try{n(t)}finally{st(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=uc.bind(null,I,e),[r.memoizedState,e]},useRef:function(e){var t=ls();return e={current:e},t.memoizedState=e},useState:function(e){e=ws(e);var t=e.queue,n=dc.bind(null,I,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:Xs,useDeferredValue:function(e,t){return $s(ls(),e,t)},useTransition:function(){var e=ws(!1);return e=tc.bind(null,I,e.queue,!0,!1),ls().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=I,a=ls();if(P){if(n===void 0)throw Error(i(407));n=n()}else{if(n=t(),G===null)throw Error(i(349));q&127||ys(r,t,n)}a.memoizedState=n;var o={value:n,getSnapshot:t};return a.queue=o,Hs(xs.bind(null,r,o,e),[e]),r.flags|=2048,Rs(9,{destroy:void 0},bs.bind(null,r,o,n,t),null),n},useId:function(){var e=ls(),t=G.identifierPrefix;if(P){var n=ia,r=ra;n=(r&~(1<<32-k(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=Zo++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=es++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:oc,useFormState:Ns,useActionState:Ns,useOptimistic:function(e){var t=ls();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=pc.bind(null,I,!0,n),n.dispatch=t,[e,t]},useMemoCache:ps,useCacheRefresh:function(){return ls().memoizedState=lc.bind(null,I)},useEffectEvent:function(e){var t=ls(),n={impl:e};return t.memoizedState=n,function(){if(W&2)throw Error(i(440));return n.impl.apply(void 0,arguments)}}},yc={readContext:ja,use:fs,useCallback:Zs,useContext:ja,useEffect:Us,useImperativeHandle:Ys,useInsertionEffect:Ks,useLayoutEffect:qs,useMemo:Qs,useReducer:hs,useRef:zs,useState:function(){return hs(ms)},useDebugValue:Xs,useDeferredValue:function(e,t){return ec(B(),L.memoizedState,e,t)},useTransition:function(){var e=hs(ms)[0],t=B().memoizedState;return[typeof e==`boolean`?e:ds(e),t]},useSyncExternalStore:vs,useId:sc,useHostTransitionStatus:oc,useFormState:Ps,useActionState:Ps,useOptimistic:function(e,t){return Ts(B(),L,e,t)},useMemoCache:ps,useCacheRefresh:cc,useEffectEvent:Gs},bc={readContext:ja,use:fs,useCallback:Zs,useContext:ja,useEffect:Us,useImperativeHandle:Ys,useInsertionEffect:Ks,useLayoutEffect:qs,useMemo:Qs,useReducer:_s,useRef:zs,useState:function(){return _s(ms)},useDebugValue:Xs,useDeferredValue:function(e,t){var n=B();return L===null?$s(n,e,t):ec(n,L.memoizedState,e,t)},useTransition:function(){var e=_s(ms)[0],t=B().memoizedState;return[typeof e==`boolean`?e:ds(e),t]},useSyncExternalStore:vs,useId:sc,useHostTransitionStatus:oc,useFormState:Ls,useActionState:Ls,useOptimistic:function(e,t){var n=B();return L===null?(n.baseState=e,[e,n.queue.dispatch]):Ts(n,L,e,t)},useMemoCache:ps,useCacheRefresh:cc,useEffectEvent:Gs};function xc(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:w({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var Sc={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=jd(),i=So(r);i.payload=t,n!=null&&(i.callback=n),t=Co(e,i,r),t!==null&&(Pd(t,e,r),wo(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=jd(),i=So(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),t=Co(e,i,r),t!==null&&(Pd(t,e,r),wo(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=jd(),r=So(n);r.tag=2,t!=null&&(r.callback=t),t=Co(e,r,n),t!==null&&(Pd(t,e,n),wo(t,e,n))}};function Cc(e,t,n,r,i,a,o){return e=e.stateNode,typeof e.shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!Yr(n,r)||!Yr(i,a):!0}function wc(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&Sc.enqueueReplaceState(t,t.state,null)}function Tc(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=w({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function Ec(e){Di(e)}function Dc(e){console.error(e)}function Oc(e){Di(e)}function kc(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function Ac(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function jc(e,t,n){return n=So(n),n.tag=3,n.payload={element:null},n.callback=function(){kc(e,t)},n}function Mc(e){return e=So(e),e.tag=3,e}function Nc(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){Ac(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){Ac(t,n,r),typeof i!=`function`&&(yd===null?yd=new Set([this]):yd.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function Pc(e,t,n,r,a){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if(t=n.alternate,t!==null&&Oa(t,n,a,!0),n=Io.current,n!==null){switch(n.tag){case 31:case 13:case 19:return Lo===null?Kd():n.alternate===null&&Y===0&&(Y=3),n.flags&=-257,n.flags|=65536,n.lanes=a,r===ro?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([r]):t.add(r),mf(e,r,a)),!1;case 22:return n.flags|=65536,r===ro?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([r]):n.add(r)),mf(e,r,a)),!1}throw Error(i(435,n.tag))}return mf(e,r,a),Kd(),!1}if(P)return t=Io.current,t===null?(r!==pa&&(t=Error(i(423),{cause:r}),ba(Yi(t,n))),e=e.current.alternate,e.flags|=65536,a&=-a,e.lanes|=a,r=Yi(r,n),a=jc(e.stateNode,r,a),To(e,a),Y!==4&&(Y=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=a,r!==pa&&(e=Error(i(422),{cause:r}),ba(Yi(e,n)))),!1;var o=Error(i(520),{cause:r});if(o=Yi(o,n),fd===null?fd=[o]:fd.push(o),Y!==4&&(Y=2),t===null)return!0;r=Yi(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=a&-a,n.lanes|=e,e=jc(n.stateNode,r,e),To(n,e),!1;case 1:if(t=n.type,o=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||o!==null&&typeof o.componentDidCatch==`function`&&(yd===null||!yd.has(o))))return n.flags|=65536,a&=-a,n.lanes|=a,a=Mc(a),Nc(a,e,n,r),To(n,a),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var Fc=Error(i(461)),Ic=!1;function Lc(e,t,n,r){t.child=e===null?vo(t,null,n,r):_o(t,e.child,n,r)}function Rc(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Aa(t),r=ns(e,t,n,o,a,i),s=os(),e!==null&&!Ic?(ss(e,t,i),fl(e,t,i)):(P&&s&&sa(t),t.flags|=1,Lc(e,t,r,i),t.child)}function zc(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!Bi(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,Bc(e,t,a,r,i)):(e=Ui(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!pl(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?Yr:n,n(o,r)&&e.ref===t.ref)return fl(e,t,i)}return t.flags|=1,e=Vi(a,r),e.ref=t.ref,e.return=t,t.child=e}function Bc(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(Yr(a,r)&&e.ref===t.ref){if(Ic=!1,t.pendingProps=r=a,pl(e,i))e.flags&131072&&(Ic=!0);else return t.lanes=e.lanes,fl(e,t,i)}}return Jc(e,t,n,r,i)}function Vc(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return Uc(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Qa(t,a===null?null:a.cachePool),a===null?Po():No(t,a),Bo(t);else return r=t.lanes=536870912,Uc(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&Qa(t,null),Po(),Vo()):(Qa(t,a.cachePool),No(t,a),Vo(),t.memoizedState=null);return Lc(e,t,i,n),t.child}function Hc(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function Uc(e,t,n,r,i){var a=Za();return a=a===null?null:{parent:F._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&Qa(t,null),Po(),Bo(t),e!==null&&Oa(e,t,r,!0),t.childLanes=i,null}function Wc(e,t){return t=rl({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function Gc(e,t,n){return _o(t,e.child,null,n),e=Wc(t,t.pendingProps),e.flags|=2,Ho(t),t.memoizedState=null,e}function Kc(e,t,n){var r=t.pendingProps,a=!!(t.flags&128);if(t.flags&=-129,e===null){if(P){if(r.mode===`hidden`)return e=Wc(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},Hc(null,e);if(zo(t),(e=N)?(e=am(e,fa),e=e!==null&&e.data===`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:na===null?null:{id:ra,overflow:ia},retryLane:536870912,hydrationErrors:null},n=Ki(e),n.return=t,t.child=n,ua=t,N=null)):e=null,e===null)throw ma(t);return t.lanes=536870912,null}return Wc(t,r)}var o=e.memoizedState;if(o!==null){var s=o.dehydrated;if(zo(t),a){if(t.flags&256)t.flags&=-257,t=Gc(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(i(558))}else if(Ic||Oa(e,t,n,!1),a=(n&e.childLanes)!==0,Ic||a){if(jo.current===null){if(r=G,r!==null&&(s=Tt(r,n),s!==0&&s!==o.retryLane))throw o.retryLane=s,Pi(e,s),Pd(r,e,s),Fc;Kd()}t=Gc(e,t,n)}else e=o.treeContext,N=lm(s.nextSibling),ua=t,P=!0,da=null,fa=!1,e!==null&&la(t,e),t=Wc(t,r),t.flags|=0x8001000;return t}return e=Vi(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function qc(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(i(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function Jc(e,t,n,r,i){return Aa(t),n=ns(e,t,n,r,void 0,i),r=os(),e!==null&&!Ic?(ss(e,t,i),fl(e,t,i)):(P&&r&&sa(t),t.flags|=1,Lc(e,t,n,i),t.child)}function Yc(e,t,n,r,i,a){return Aa(t),t.updateQueue=null,n=is(t,r,n,i),rs(e),r=os(),e!==null&&!Ic?(ss(e,t,a),fl(e,t,a)):(P&&r&&sa(t),t.flags|=1,Lc(e,t,n,a),t.child)}function Xc(e,t,n,r,i){if(Aa(t),t.stateNode===null){var a=Li,o=n.contextType;typeof o==`object`&&o&&(a=ja(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=Sc,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},bo(t),o=n.contextType,a.context=typeof o==`object`&&o?ja(o):Li,a.state=t.memoizedState,o=n.getDerivedStateFromProps,typeof o==`function`&&(xc(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&Sc.enqueueReplaceState(a,a.state,null),Oo(t,r,a,i),Do(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=Tc(n,s);a.props=c;var l=a.context,u=n.contextType;o=Li,typeof u==`object`&&u&&(o=ja(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&wc(t,a,r,o),yo=!1;var f=t.memoizedState;a.state=f,Oo(t,r,a,i),Do(),l=t.memoizedState,s||f!==l||yo?(typeof d==`function`&&(xc(t,n,d,r),l=t.memoizedState),(c=yo||Cc(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,xo(e,t),o=t.memoizedProps,u=Tc(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=Li,typeof l==`object`&&l&&(c=ja(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&wc(t,a,r,c),yo=!1,f=t.memoizedState,a.state=f,Oo(t,r,a,i),Do();var p=t.memoizedState;o!==d||f!==p||yo||e!==null&&e.dependencies!==null&&ka(e.dependencies)?(typeof s==`function`&&(xc(t,n,s,r),p=t.memoizedState),(u=yo||Cc(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&ka(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,qc(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=_o(t,e.child,null,i),t.child=_o(t,null,n,i)):Lc(e,t,n,i),t.memoizedState=a.state,e=t.child):e=fl(e,t,i),e}function Zc(e,t,n,r){return va(),t.flags|=256,Lc(e,t,n,r),t.child}var Qc={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function $c(e){return{baseLanes:e,cachePool:$a()}}function el(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=ud),e}function tl(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(Uo.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(P){if(i?Ro(t):Vo(),(e=N)?(e=am(e,fa),e=e!==null&&e.data!==`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:na===null?null:{id:ra,overflow:ia},retryLane:536870912,hydrationErrors:null},n=Ki(e),n.return=t,t.child=n,ua=t,N=null)):e=null,e===null)throw ma(t);return t.lanes=sm(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(Vo(),i=t.mode,a=rl({mode:`hidden`,children:a},i),r=Wi(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=$c(n),r.childLanes=el(e,o,n),t.memoizedState=Qc,Hc(null,r)):(Ro(t),nl(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return al(e,t,a,o,r,c,s,n)}return i?(Vo(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=Vi(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=Wi(i,a,n,null),i.flags|=2):i=Vi(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,Hc(null,r),r=t.child,i=e.child.memoizedState,i===null?i=$c(n):(a=i.cachePool,a===null?a=$a():(s=F._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=el(e,o,n),t.memoizedState=Qc,Hc(e.child,r)):(Ro(t),n=e.child,e=n.sibling,n=Vi(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&(o=t.deletions,o===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function nl(e,t){return t=rl({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function rl(e,t){return e=zi(22,e,null,t),e.lanes=0,e}function il(e,t,n){return _o(t,e.child,null,n),e=nl(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function al(e,t,n,r,a,o,s,c){if(n)return t.flags&256?(Ro(t),t.flags&=-257,il(e,t,c)):t.memoizedState===null?(Vo(),o=a.fallback,s=t.mode,a=rl({mode:`visible`,children:a.children},s),o=Wi(o,s,c,null),o.flags|=2,a.return=t,o.return=t,a.sibling=o,t.child=a,_o(t,e.child,null,c),a=t.child,a.memoizedState=$c(c),a.childLanes=el(e,r,c),t.memoizedState=Qc,Hc(null,a)):(Vo(),t.child=e.child,t.flags|=128,null);if(Ro(t),sm(o)){if(r=o.nextSibling&&o.nextSibling.dataset)var l=r.dgst;return r=l,r!==``&&(a=Error(i(419)),a.stack=``,a.digest=r,ba({value:a,source:null,stack:null})),il(e,t,c)}if(Ic||Oa(e,t,c,!1),r=(c&e.childLanes)!==0,Ic||r){if(jo.current!==null)return il(e,t,c);if(r=G,r!==null&&(a=Tt(r,c),a!==0&&a!==s.retryLane))throw s.retryLane=a,Pi(e,a),Pd(r,e,a),Fc;return om(o)||Kd(),il(e,t,c)}return om(o)?(t.flags|=192,t.child=e.child,null):(e=s.treeContext,N=lm(o.nextSibling),ua=t,P=!0,da=null,fa=!1,e!==null&&la(t,e),t=nl(t,a.children),t.flags|=0x8001000,t)}function ol(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),Ea(e.return,t,n)}function sl(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&Ko(n)===null&&(t=e),e=e.sibling}return t}function cl(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function ll(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function ul(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=Uo.current;if(t.flags&128)return Wo(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,Wo(t,o),i===`backwards`&&e!==null?(ll(e),Lc(e,t,r,n),ll(e)):Lc(e,t,r,n),r=P?$i:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&ol(e,n,t);else if(e.tag===19)ol(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:n=sl(t.child),n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,ll(t)),cl(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if(e=i.alternate,e!==null&&Ko(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}cl(t,!0,n,null,a,r);break;case`together`:cl(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:n=sl(t.child),n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),cl(t,!1,i,n,a,r)}return t.child}function dl(e,t,n){var r=t.pendingProps;return wa(t,t.type,r.value),Lc(e,t,r.children,n),t.child}function fl(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),sd|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(Oa(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(i(153));if(t.child!==null){for(e=t.child,n=Vi(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Vi(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function pl(e,t){return(e.lanes&t)!==0||(e=e.dependencies,!!(e!==null&&ka(e)))}function ml(e,t,n){switch(t.tag){case 3:Fe(t,t.stateNode.containerInfo),wa(t,F,e.memoizedState.cache),va();break;case 27:case 5:Le(t);break;case 4:Fe(t,t.stateNode.containerInfo);break;case 10:wa(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,zo(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return Ro(t),t.flags|=128,null;r=Oa(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?tl(e,t,n):(Ro(t),e=fl(e,t,n),e===null?null:e.sibling)}Ro(t);break;case 19:if(t.flags&128)return ul(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(Oa(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return ul(e,t,n);t.flags|=128}if(i=t.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),Wo(t,Uo.current),r)break;return null;case 22:return t.lanes=0,Vc(e,t,n,t.pendingProps);case 24:wa(t,F,e.memoizedState.cache)}return fl(e,t,n)}function hl(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)Ic=!0;else{if(!pl(e,n)&&!(t.flags&128))return Ic=!1,ml(e,t,n);Ic=!!(e.flags&131072)}}else Ic=!1,P&&t.flags&1048576&&oa(t,$i,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=oo(t.elementType),t.type=e,typeof e==`function`)Bi(e)?(r=Tc(e,r),t.tag=1,t=Xc(null,t,e,r,n)):(t.tag=0,t=Jc(null,t,e,r,n));else{if(e!=null){var a=e.$$typeof;if(a===de){t.tag=11,t=Rc(null,t,e,r,n);break e}if(a===me){t.tag=14,t=zc(null,t,e,r,n);break e}if(a===ue){t.tag=10,t.type=e,t=dl(null,t,n);break e}}throw t=we(e)||e,Error(i(306,t,``))}}return t;case 0:return Jc(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,a=Tc(r,t.pendingProps),Xc(e,t,r,a,n);case 3:e:{if(Fe(t,t.stateNode.containerInfo),e===null)throw Error(i(387));r=t.pendingProps;var o=t.memoizedState;a=o.element,xo(e,t),Oo(t,r,null,n);var s=t.memoizedState;if(r=s.cache,wa(t,F,r),r!==o.cache&&Da(t,[F],n,!0),Do(),r=s.element,o.isDehydrated){if(o={element:r,isDehydrated:!1,cache:s.cache},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){t=Zc(e,t,r,n);break e}if(r!==a){a=Yi(Error(i(424)),t),ba(a),t=Zc(e,t,r,n);break e}for(e=t.stateNode.containerInfo,e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,N=lm(e.firstChild),ua=t,P=!0,da=null,fa=!0,n=vo(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(va(),r===a){t=fl(e,t,n);break e}Lc(e,t,r,n)}t=t.child}return t;case 26:return qc(e,t),e===null?(n=Nm(t.type,null,t.pendingProps,null))?t.memoizedState=n:P||(t.stateNode=fp(t.type,t.pendingProps,Ne.current,t)):t.memoizedState=Nm(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return Le(t),e===null&&P&&(r=t.stateNode=hm(t.type,t.pendingProps,Ne.current),ua=t,fa=!0,a=N,Sp(t.type)?(um=a,N=lm(r.firstChild)):N=a),Lc(e,t,t.pendingProps.children,n),qc(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&P&&((a=r=N)&&(r=rm(r,t.type,t.pendingProps,fa),r===null?a=!1:(t.stateNode=r,ua=t,N=lm(r.firstChild),fa=!1,a=!0)),a||ma(t)),Le(t),a=t.type,o=t.pendingProps,s=e===null?null:e.memoizedProps,r=o.children,pp(a,o)?r=null:s!==null&&pp(a,s)&&(t.flags|=32),t.memoizedState!==null&&(a=ns(e,t,as,null,null,n),sh._currentValue=a),qc(e,t),Lc(e,t,r,n),t.child;case 6:return e===null&&P&&((e=n=N)&&(n=im(n,t.pendingProps,fa),n===null?e=!1:(t.stateNode=n,ua=t,N=null,e=!0)),e||ma(t)),null;case 13:return tl(e,t,n);case 4:return Fe(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=_o(t,null,r,n):Lc(e,t,r,n),t.child;case 11:return Rc(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,qc(e,t),Lc(e,t,r,n),t.child;case 8:case 12:return Lc(e,t,t.pendingProps.children,n),t.child;case 10:return dl(e,t,n);case 9:return a=t.type._context,r=t.pendingProps.children,Aa(t),a=ja(a),r=r(a),t.flags|=1,Lc(e,t,r,n),t.child;case 14:return zc(e,t,t.type,t.pendingProps,n);case 15:return Bc(e,t,t.type,t.pendingProps,n);case 19:return ul(e,t,n);case 31:return Kc(e,t,n);case 22:return Vc(e,t,n,t.pendingProps);case 24:return Aa(t),r=ja(F),e===null?(a=Za(),a===null&&(a=G,o=La(),a.pooledCache=o,o.refCount++,o!==null&&(a.pooledCacheLanes|=n),a=o),t.memoizedState={parent:r,cache:a},bo(t),wa(t,F,a)):((e.lanes&n)!==0&&(xo(e,t),Oo(t,null,null,n),Do()),a=e.memoizedState,o=t.memoizedState,a.parent===r?(r=o.cache,wa(t,F,r),r!==a.cache&&Da(t,[F],n,!0)):(a={parent:r,cache:r},t.memoizedState=a,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=a),wa(t,F,r))),Lc(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),r=t.pendingProps,r.name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:P&&sa(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:qc(e,t),Lc(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(i(156,t.tag))}function gl(e){e.flags|=4}function _l(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?Jm(t,r):Jm(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(Ud())e.flags|=8192;else throw so=ro,to}}else e.flags&=-16777217}function vl(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!Ym(t)){if(Ud())e.flags|=8192;else throw so=ro,to}}function yl(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:yt(),e.lanes|=t,dd|=t)}function bl(e,t){if(!P)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function V(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function xl(e,t,n){var r=t.pendingProps;switch(ca(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return V(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),Ta(F),Ie(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(_a(t)?gl(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,ya())),V(t),null;case 26:var a=t.type,o=t.memoizedState;return e===null?(gl(t),o===null?(V(t),_l(t,a,null,r,n)):(V(t),vl(t,o))):o?o===e.memoizedState?(V(t),t.flags&=-16777217):(gl(t),V(t),vl(t,o)):(e=e.memoizedProps,e!==r&&gl(t),V(t),_l(t,a,e,r,n)),null;case 27:if(Re(t),n=Ne.current,a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&gl(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return V(t),t.subtreeFlags&=-33554433,null}e=je.current,_a(t)?ha(t,e):(e=hm(a,r,n),t.stateNode=e,gl(t))}return V(t),t.subtreeFlags&=-33554433,null;case 5:if(Re(t),a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&gl(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return V(t),t.subtreeFlags&=-33554433,null}if(o=je.current,_a(t))ha(t,o);else{var s=lp(Ne.current);switch(o){case 1:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case 2:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;default:switch(a){case`svg`:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case`math`:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;case`script`:o=s.createElement(`div`),o.innerHTML=`<script><\/script>`,o=o.removeChild(o.firstChild);break;case`select`:o=typeof r.is==`string`?s.createElement(`select`,{is:r.is}):s.createElement(`select`),r.multiple?o.multiple=!0:r.size&&(o.size=r.size);break;default:o=typeof r.is==`string`?s.createElement(a,{is:r.is}):s.createElement(a)}}o[jt]=t,o[Mt]=r;e:for(s=t.child;s!==null;){if(s.tag===5||s.tag===6)o.appendChild(s.stateNode);else if(s.tag!==4&&s.tag!==27&&s.child!==null){s.child.return=s,s=s.child;continue}if(s===t)break;for(;s.sibling===null;){if(s.return===null||s.return===t)break e;s=s.return}s.sibling.return=s.return,s=s.sibling}switch(t.stateNode=o,np(o,a,r),a){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&gl(t)}}return V(t),t.subtreeFlags&=-33554433,_l(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&gl(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(i(166));if(e=Ne.current,_a(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,a=ua,a!==null)switch(a.tag){case 27:case 5:r=a.memoizedProps}e[jt]=t,e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||ep(e.nodeValue,n)),e||ma(t,!0)}else e=lp(e).createTextNode(r),e[jt]=t,t.stateNode=e}return V(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=_a(t),n!==null){if(e===null){if(!r)throw Error(i(318));if(e=t.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(557));e[jt]=t}else va(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;V(t),e=!1}else n=ya(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(Ho(t),t):(Ho(t),null);if(t.flags&128)throw Error(i(558))}return V(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(a=_a(t),r!==null&&r.dehydrated!==null){if(e===null){if(!a)throw Error(i(318));if(a=t.memoizedState,a=a===null?null:a.dehydrated,!a)throw Error(i(317));a[jt]=t}else va(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;V(t),a=!1}else a=ya(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),a=!0;if(!a)return t.flags&256?(Ho(t),t):(Ho(t),null)}return Ho(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,a=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(a=r.alternate.memoizedState.cachePool.pool),o=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(o=r.memoizedState.cachePool.pool),o!==a&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),yl(t,t.updateQueue),V(t),null);case 4:return Ie(),e===null&&Wf(t.stateNode.containerInfo),t.flags|=67108864,V(t),null;case 10:return Ta(t.type),V(t),null;case 19:if(Go(t),r=t.memoizedState,r===null)return V(t),null;if(a=!!(t.flags&128),o=r.rendering,o===null){if(a)bl(r,!1);else{if(Y!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(o=Ko(e),o!==null){for(t.flags|=128,bl(r,!1),e=o.updateQueue,t.updateQueue=e,yl(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)Hi(n,e),n=n.sibling;return Wo(t,Uo.current&1|2),P&&aa(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&Ze()>_d&&(t.flags|=128,a=!0,bl(r,!1),t.lanes=4194304)}}else{if(!a){if(e=Ko(o),e!==null){if(t.flags|=128,a=!0,e=e.updateQueue,t.updateQueue=e,yl(t,e),bl(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!o.alternate&&!P)return V(t),null}else 2*Ze()-r.renderingStartTime>_d&&n!==536870912&&(t.flags|=128,a=!0,bl(r,!1),t.lanes=4194304)}r.isBackwards?(o.sibling=t.child,t.child=o):(e=r.last,e===null?t.child=o:e.sibling=o,r.last=o)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=Ze(),e.sibling=null,o=Uo.current,o=a?o&1|2:o&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||P?Wo(t,o):(n=o,D(Io,t),D(Uo,n),Lo===null&&(Lo=t)),P&&aa(t,r.treeForkCount),e}return V(t),null;case 22:case 23:return Ho(t),Fo(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(V(t),t.subtreeFlags&6&&(t.flags|=8192)):V(t),n=t.updateQueue,n!==null&&yl(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&Ae(Xa),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),Ta(F),V(t),null;case 25:return null;case 30:return t.flags|=33554432,V(t),null}throw Error(i(156,t.tag))}function Sl(e,t){switch(ca(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Ta(F),Ie(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Re(t),null;case 31:if(t.memoizedState!==null){if(Ho(t),t.alternate===null)throw Error(i(340));va()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(Ho(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(i(340));va()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return Go(t),e=t.flags,e&65536?(t.flags=e&-65537|128,e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return Ie(),null;case 10:return Ta(t.type),null;case 22:case 23:return Ho(t),Fo(),e!==null&&Ae(Xa),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return Ta(F),null;default:return null}}function Cl(e,t){switch(ca(t),t.tag){case 3:Ta(F),Ie();break;case 26:case 27:case 5:Re(t);break;case 4:Ie();break;case 31:t.memoizedState!==null&&Ho(t);break;case 13:Ho(t);break;case 19:Go(t);break;case 10:Ta(t.type);break;case 22:case 23:Ho(t),Fo(),e!==null&&Ae(Xa);break;case 24:Ta(F)}}function wl(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){Z(t,t.return,e)}}function Tl(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){Z(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){Z(t,t.return,e)}}function El(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Ao(t,n)}catch(t){Z(e,e.return,t)}}}function Dl(e,t,n){n.props=Tc(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){Z(e,t,n)}}function Ol(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=wi(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=Pp(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new Fp(e);h(e.child,!1,Qp,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){Z(e,t,n)}}function kl(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){Z(e,t,n)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){Z(e,t,n)}else n.current=null}}function Al(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)em(e.stateNode,t[n])}function jl(e){for(var t=e.return;t!==null&&(Pl(t)&&em(e.stateNode,t.stateNode),!Nl(t));)t=t.return}function Ml(e){for(var t=e.return;t!==null&&(Pl(t)&&tm(e.stateNode,t.stateNode),!Nl(t));)t=t.return}function Nl(e){return e.tag===5||e.tag===3||e.tag===27}function Pl(e){return e&&e.tag===7&&e.stateNode!==null}function Fl(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){Z(e,e.return,t)}}function Il(e,t,n){try{var r=e.stateNode;ip(r,e.type,n,t),r[Mt]=t}catch(t){Z(e,e.return,t)}}function Ll(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Sp(e.type)||e.tag===4}function Rl(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Ll(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Sp(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function zl(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):(t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n,t.appendChild(i),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=En)),Al(e,r),j=!0;else if(i!==4&&(i===27&&(Al(e,r),r=null,Sp(e.type)&&(n=e.stateNode,t=null)),e=e.child,e!==null))for(zl(e,t,n,r),e=e.sibling;e!==null;)zl(e,t,n,r),e=e.sibling}function Bl(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),Al(e,r),j=!0;else if(i!==4&&(i===27&&(Al(e,r),r=null,Sp(e.type)&&(n=e.stateNode)),e=e.child,e!==null))for(Bl(e,t,n,r),e=e.sibling;e!==null;)Bl(e,t,n,r),e=e.sibling}function Vl(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);np(t,r,n),t[jt]=e,t[Mt]=n}catch(t){Z(e,e.return,t)}}var Hl=!1,Ul=null;function Wl(e){(e.tag===30||e.subtreeFlags&33554432)&&(Hl=!0)}var Gl=null;function Kl(){var e=Gl;return Gl=null,e}var ql=0;function Jl(e,t,n,r,i){return ql=0,Yl(e.child,t,n,r,i)}function Yl(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=Op(o);r.push(s),s.view&&(a=!0)}else a||Op(o).view&&(a=!0);Hl=!0,Tp(o,ql===0?t:t+`_`+ql,n),ql++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||Yl(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function Xl(e,t){for(;e!==null;)e.tag===5?Ep(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||Xl(e.child,t),e=e.sibling}function Zl(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(Zl(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(i(544));var n=t.name;t=Ei(t.default,t.share),t!==`none`&&(Jl(e,n,t,null,!1)||Xl(e.child,!1))}e=e.sibling}}function Ql(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=wi(r,n),a=Ei(r.default,n.paired?r.share:r.enter);a===`none`?Zl(e):Jl(e,i,a,null,!1)?(Zl(e),n.paired||t||Nd(e,r.onEnter)):Xl(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)Ql(e,t),e=e.sibling;else Zl(e)}function $l(e){if(Ul!==null&&Ul.size!==0){var t=Ul;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=Ei(n.default,n.share);if(a!==`none`&&(Jl(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,Nd(e,n.onShare)):Xl(e.child,!1)),t.delete(r),t.size===0)break}}}$l(e)}e=e.sibling}}}function eu(e){if(e.tag===30){var t=e.memoizedProps,n=wi(t,e.stateNode),r=Ul===null?void 0:Ul.get(n),i=Ei(t.default,r===void 0?t.exit:t.share);i!==`none`&&(Jl(e,n,i,null,!1)?r===void 0?Nd(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,Ul.delete(n),Nd(e,t.onShare)):Xl(e.child,!1)),Ul!==null&&$l(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)eu(e),e=e.sibling;else Ul!==null&&$l(e)}function tu(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=wi(t,e.stateNode);t=Ei(t.default,t.update),e.flags&=-5,t!==`none`&&Jl(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&tu(e);e=e.sibling}}function nu(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,Xl(e.child,!1))}nu(e)}e=e.sibling}}function ru(e){if(e.tag===30)e.stateNode.paired=null,Xl(e.child,!1),nu(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)ru(e),e=e.sibling;else nu(e)}function iu(e){for(e=e.child;e!==null;)e.tag===30?Xl(e.child,!1):e.subtreeFlags&33554432&&iu(e),e=e.sibling}function au(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&ql<a.length){var l=a[ql],u=Op(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&Tp(c,ql===0?n:n+`_`+ql,i),s&&e.flags&4||(Gl===null&&(Gl=[]),Gl.push(c,ql===0?r:r+`_`+ql,t.memoizedProps)),ql++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:au(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function ou(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=wi(n,r),a=Ei(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(kp)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;ql=0,i=au(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||Nd(e,n.onUpdate))}else e.subtreeFlags&33554432&&ou(e,t);e=e.sibling}}var su=!1,H=!1,cu=!1,lu=!1,uu=typeof WeakSet==`function`?WeakSet:Set,du=null,fu=!1,pu=!1,mu=!1,hu=!1;function gu(e,t,n){if(e=e.containerInfo,sp=gh,e=ei(e),ti(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(cp={focusedElem:e,selectionRange:r},gh=!1,n=(n&335544064)===n,du=t,t=n?9270:1024;du!==null;){if(e=du,n&&(r=e.deletions,r!==null))for(a=0;a<r.length;a++)n&&eu(r[a]);if(e.alternate===null&&e.flags&2)n&&Wl(e),_u(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&eu(r),_u(n);continue}if(r!==null&&r.memoizedState!==null){n&&Wl(e),_u(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,du=r):(n&&tu(e),_u(n))}}Ul=null}function _u(e){for(;du!==null;){var t=du,n=e,r=t.alternate,a=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(a&1024&&r!==null){n=void 0,a=r.memoizedProps,r=r.memoizedState;var o=t.stateNode;try{var s=Tc(t.type,a);n=o.getSnapshotBeforeUpdate(s,r),o.__reactInternalSnapshotBeforeUpdate=n}catch(e){Z(t,t.return,e)}}break;case 3:if(a&1024){if(r=t.stateNode.containerInfo,n=r.nodeType,n===9)nm(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:nm(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=wi(r.memoizedProps,r.stateNode),a=t.memoizedProps,a=Ei(a.default,a.update),a!==`none`&&Jl(r,n,a,r.memoizedState=[],!0));break;default:if(a&1024)throw Error(i(163))}if(r=t.sibling,r!==null){r.return=t.return,du=r;break}du=t.return}}function vu(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:Lu(e,n),r&4&&wl(5,n);break;case 1:if(Lu(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){Z(n,n.return,e)}else{var i=Tc(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){Z(n,n.return,e)}}}r&64&&El(n),r&512&&Ol(n,n.return);break;case 3:if(Lu(e,n),r&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{Ao(e,t)}catch(e){Z(n,n.return,e)}}break;case 27:t===null&&r&4&&Vl(n);case 26:case 5:Lu(e,n),t===null&&r&4&&Fl(n),r&512&&Ol(n,n.return);break;case 12:Lu(e,n);break;case 31:Lu(e,n),r&4&&Eu(e,n);break;case 13:Lu(e,n),r&4&&Du(e,n),r&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=_f.bind(null,n),cm(e,n))));break;case 22:if(r=n.memoizedState!==null||su,!r){var a=t!==null&&t.memoizedState!==null||H;t=su,i=H,su=r,(H=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),zu(e,n,r)):Lu(e,n),su=t,H=i}break;case 30:Lu(e,n),r&512&&Ol(n,n.return);break;case 7:r&512&&Ol(n,n.return);default:Lu(e,n)}}function yu(e,t){for(e=e.child;e!==null;)bu(e,t),e=e.sibling}function bu(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){Z(e,e.return,t)}xu(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,j=!0}catch(t){Z(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?wp(s,!0):wp(e.stateNode,!1)}catch(t){Z(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&yu(e,t);break;default:yu(e,t)}}function xu(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:bu(n,r);break e;case 22:n.memoizedState===null&&xu(n,r);break e;default:xu(n,r)}}e=e.sibling}}function Su(e){var t=e.alternate;t!==null&&(e.alternate=null,Su(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&Bt(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var U=null,Cu=!1;function wu(e,t,n){for(n=n.child;n!==null;)Tu(e,t,n),n=n.sibling}function Tu(e,t,n){if(O&&typeof O.onCommitFiberUnmount==`function`)try{O.onCommitFiberUnmount(ot,n)}catch{}switch(n.tag){case 26:H||kl(n,t),wu(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!H&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:H||kl(n,t),Ml(n);var r=U,i=Cu;Sp(n.type)&&(U=n.stateNode,Cu=!1),wu(e,t,n),gm(n.stateNode,n.type,n.memoizedProps),U=r,Cu=i;break;case 5:H||kl(n,t),Ml(n);case 6:if(n.tag===6&&Ml(n),r=U,i=Cu,U=null,wu(e,t,n),U=r,Cu=i,U!==null){if(Cu)try{(U.nodeType===9?U.body:U.nodeName===`HTML`?U.ownerDocument.body:U).removeChild(n.stateNode),j=!0}catch(e){Z(n,t,e)}else try{U.removeChild(n.stateNode),j=!0}catch(e){Z(n,t,e)}}break;case 18:U!==null&&(Cu?(e=U,Cp(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),Hh(e)):Cp(U,n.stateNode));break;case 4:r=U,i=Cu,U=n.stateNode.containerInfo,Cu=!0,wu(e,t,n),U=r,Cu=i;break;case 0:case 11:case 14:case 15:Tl(2,n,t),H||Tl(4,n,t),wu(e,t,n);break;case 1:H||(kl(n,t),r=n.stateNode,typeof r.componentWillUnmount==`function`&&Dl(n,t,r)),wu(e,t,n);break;case 21:wu(e,t,n);break;case 22:H=(r=H)||n.memoizedState!==null,wu(e,t,n),H=r;break;case 30:kl(n,t),wu(e,t,n);break;case 7:H||kl(n,t),wu(e,t,n);break;default:wu(e,t,n)}}function Eu(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Hh(e)}catch(e){Z(t,t.return,e)}}}function Du(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Hh(e)}catch(e){Z(t,t.return,e)}}function Ou(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new uu),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new uu),t;default:throw Error(i(435,e.tag))}}function ku(e,t){var n=Ou(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=vf.bind(null,e,t);t.then(r,r)}})}function Au(e,t,n){var r=t.deletions;if(r!==null)for(var a=0;a<r.length;a++){var o=r[a],s=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(Sp(l.type)){U=l.stateNode,Cu=!1;break e}break;case 5:U=l.stateNode,Cu=!1;break e;case 3:case 4:U=l.stateNode.containerInfo,Cu=!0;break e}l=l.return}if(U===null)throw Error(i(160));Tu(s,c,o),U=null,Cu=!1,s=o.alternate,s!==null&&(s.return=null),o.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)Mu(t,e,n),t=t.sibling}var ju=null;function Mu(e,t,n){var r=e.alternate,a=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(a&4&&(r=e.updateQueue,r=r===null?null:r.events,r!==null))for(var o=0;o<r.length;o++){var s=r[o];s.ref.impl=s.nextImpl}Au(t,e,n),Nu(e),a&4&&(Tl(3,e,e.return),wl(3,e),Tl(5,e,e.return));break;case 1:Au(t,e,n),Nu(e),a&512&&(H||r===null||kl(r,r.return)),a&64&&su&&(e=e.updateQueue,e!==null&&(t=e.callbacks,t!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t))));break;case 26:if(o=ju,Au(t,e,n),Nu(e),a&512&&(H||r===null||kl(r,r.return)),a&4){if(a=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(su)e.stateNode=fp(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,a=o.ownerDocument||o;t:switch(t){case`title`:r=a.getElementsByTagName(`title`)[0],(!r||r[Rt]||r[jt]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=a.createElement(t),a.head.insertBefore(r,a.querySelector(`head > title`))),np(r,t,n),r[jt]=e,A(r),t=r;break e;case`link`:if(o=Gm(`link`,`href`,a).get(t+(n.href||``))){for(s=0;s<o.length;s++)if(r=o[s],r.getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){o.splice(s,1);break t}}r=a.createElement(t),np(r,t,n),a.head.appendChild(r);break;case`meta`:if(o=Gm(`meta`,`content`,a).get(t+(n.content||``))){for(s=0;s<o.length;s++)if(r=o[s],r.getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){o.splice(s,1);break t}}r=a.createElement(t),np(r,t,n),a.head.appendChild(r);break;default:throw Error(i(468,t))}r[jt]=e,A(r),t=r}e.stateNode=t}}else su||Km(o,e.type,e.stateNode)}else e.stateNode=Bm(o,n,e.memoizedProps)}else a===n?n===null&&e.stateNode!==null&&Il(e,e.memoizedProps,r.memoizedProps):(a===null?(t=r.stateNode,t===null||H||t.parentNode.removeChild(t)):a.count--,n===null?su||Km(o,e.type,e.stateNode):Bm(o,n,e.memoizedProps))}break;case 27:Au(t,e,n),Nu(e),a&512&&(H||r===null||kl(r,r.return)),r!==null&&a&4&&Il(e,e.memoizedProps,r.memoizedProps);break;case 5:if(o=cu,cu=!1,Au(t,e,n),cu=o,Nu(e),a&512&&(H||r===null||kl(r,r.return)),e.flags&32){t=e.stateNode;try{vn(t,``),j=!0}catch(t){Z(e,e.return,t)}}a&4&&e.stateNode!=null&&(t=e.memoizedProps,Il(e,t,r===null?t:r.memoizedProps)),a&1024&&(lu=!0);break;case 6:if(Au(t,e,n),Nu(e),a&4){if(e.stateNode===null)throw Error(i(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,j=!0}catch(t){Z(e,e.return,t)}}break;case 3:if(j=!1,Wm=null,o=ju,ju=bm(t.containerInfo),Au(t,e,n),ju=o,Nu(e),a&4&&r!==null&&r.memoizedState.isDehydrated)try{Hh(t.containerInfo)}catch(t){Z(e,e.return,t)}lu&&(lu=!1,Pu(e)),j=!1;break;case 4:a=cu,cu=su,r=en(),o=ju,ju=bm(e.stateNode.containerInfo),Au(t,e,n),Nu(e),ju=o,j&&pu&&(mu=!0),j=r,cu=a;break;case 12:Au(t,e,n),Nu(e);break;case 31:Au(t,e,n),Nu(e),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,ku(e,t)));break;case 13:Au(t,e,n),Nu(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(hd=Ze()),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,ku(e,t)));break;case 22:o=e.memoizedState!==null,s=r!==null&&r.memoizedState!==null;var c=su,l=H,u=cu;su=c||o,cu=u||o,H=l||s,Au(t,e,n),H=l,cu=u,su=c,Nu(e),a&8192&&(t=e.stateNode,t._visibility=o?t._visibility&-2:t._visibility|1,!o||r===null||s||su||H||(t=s||H,n=su,r=H,su=o||su,H=t,Ru(e,2),su=n,H=r),!o&&cu||yu(e,o)),a&4&&(t=e.updateQueue,t!==null&&(n=t.retryQueue,n!==null&&(t.retryQueue=null,ku(e,n))));break;case 19:Au(t,e,n),Nu(e),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,ku(e,t)));break;case 30:a&512&&(H||r===null||kl(r,r.return)),a=en(),o=pu,s=(n&335544064)===n,c=e.memoizedProps,pu=s&&Ei(c.default,c.update)!==`none`,Au(t,e,n),Nu(e),s&&r!==null&&j&&(e.flags|=4),pu=o,j=a;break;case 21:break;case 7:a&512&&(H||r===null||kl(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:Au(t,e,n),Nu(e)}}function Nu(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(Ll(r)){n=r;break}r=r.return}r=null;for(var a=e.return;a!==null;){if(Pl(a)){var o=a.stateNode;r===null?r=[o]:r.push(o)}if(Nl(a))break;a=a.return}var s=r;if(n==null)throw Error(i(160));switch(n.tag){case 27:var c=n.stateNode;Bl(e,Rl(e),c,s);break;case 5:var l=n.stateNode;n.flags&32&&(vn(l,``),n.flags&=-33),Bl(e,Rl(e),l,s);break;case 3:case 4:var u=n.stateNode.containerInfo;zl(e,Rl(e),u,s);break;default:throw Error(i(161))}}catch(t){Z(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Pu(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;Pu(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,gh=!0,t.reset(),gh=!1),e=e.sibling}}function Fu(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)Iu(t,e),t=t.sibling;else ou(t,!1)}function Iu(e,t){var n=e.alternate;if(n===null)Ql(e,!1);else switch(e.tag){case 3:if(hu=fu=!1,Kl(),Fu(t,e),!fu&&!mu){if(e=Gl,e!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];Ep(n,e[r+2]),n=n.ownerDocument.documentElement,n!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),hu=!0}Gl=null;break;case 5:Fu(t,e);break;case 4:r=fu,fu=!1,Fu(t,e),fu&&(mu=!0),fu=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?Fu(t,e):Ql(e,!1));break;case 30:r=fu,i=Kl(),fu=!1,Fu(t,e),fu&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=wi(a,o),o=wi(n.memoizedProps,o);var s=Ei(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,ql=0,t=au(e,n,t,o,s,a,!0),ql!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(Nd(e,e.memoizedProps.onUpdate),Gl=i):i!==null&&(i.push.apply(i,Gl),Gl=i),fu=e.flags&32?!0:r;break;default:Fu(t,e)}}function Lu(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)vu(e,t.alternate,t),t=t.sibling}function Ru(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:Tl(4,n,n.return),Ru(n,r);break;case 1:kl(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&Dl(n,n.return,i),Ru(n,r);break;case 27:r&2&&gm(n.stateNode,n.type,n.memoizedProps);case 5:kl(n,n.return),n.tag!==5&&n.tag!==27||Ml(n),Ru(n,r);break;case 6:Ml(n);break;case 26:kl(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||H||i.parentNode.removeChild(i),Ru(n,r);break;case 22:n.memoizedState===null&&Ru(n,r);break;case 30:kl(n,n.return),Ru(n,r);break;case 7:kl(n,n.return);default:Ru(n,r)}e=e.sibling}}function zu(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:zu(i,a,n),wl(4,a);break;case 1:if(zu(i,a,n),r=a,i=r.stateNode,typeof i.componentDidMount==`function`)try{i.componentDidMount()}catch(e){Z(r,r.return,e)}if(r=a,i=r.updateQueue,i!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)ko(l[i],c)}catch(e){Z(r,r.return,e)}}s&&o&64&&El(a),Ol(a,a.return);break;case 27:n&2&&Vl(a);case 5:a.tag!==5&&a.tag!==27||jl(a),zu(i,a,n),s&&r===null&&o&4&&Fl(a),Ol(a,a.return);break;case 6:jl(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||su||Km(bm(c.ownerDocument),a.type,c),zu(i,a,n),s&&r===null&&o&4&&Fl(a),Ol(a,a.return);break;case 12:zu(i,a,n);break;case 31:zu(i,a,n),s&&o&4&&Eu(i,a);break;case 13:zu(i,a,n),s&&o&4&&Du(i,a);break;case 22:a.memoizedState===null&&zu(i,a,n),Ol(a,a.return);break;case 30:zu(i,a,n),Ol(a,a.return);break;case 7:Ol(a,a.return);default:zu(i,a,n)}t=t.sibling}}function Bu(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&Ra(n))}function Vu(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&Ra(e))}function Hu(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)Uu(e,t,n,r),t=t.sibling;else i&&iu(t)}function Uu(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&ru(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:Hu(e,t,n,r),a&2048&&wl(9,t);break;case 1:Hu(e,t,n,r);break;case 3:Hu(e,t,n,r),i&&hu&&(e=e.containerInfo,e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,e.style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),e=e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==a&&(t.refCount++,a!=null&&Ra(a)));break;case 12:if(a&2048){Hu(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){Z(t,t.return,e)}}else Hu(e,t,n,r);break;case 31:case 13:Hu(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&ru(t),o._visibility&2?Hu(e,t,n,r):(o._visibility|=2,Wu(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&ru(s),o._visibility&2?Hu(e,t,n,r):Gu(e,t)),a&2048&&Bu(s,t);break;case 24:Hu(e,t,n,r),a&2048&&Vu(t.alternate,t);break;case 30:i&&(a=t.alternate,a!==null&&(Xl(a.child,!0),Xl(t.child,!0))),Hu(e,t,n,r);break;default:Hu(e,t,n,r)}}function Wu(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:Wu(a,o,s,c,i),wl(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,Wu(a,o,s,c,i)):u._visibility&2?Wu(a,o,s,c,i):Gu(a,o),i&&l&2048&&Bu(o.alternate,o);break;case 24:Wu(a,o,s,c,i),i&&l&2048&&Vu(o.alternate,o);break;default:Wu(a,o,s,c,i)}t=t.sibling}}function Gu(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:Gu(n,r),i&2048&&Bu(r.alternate,r);break;case 24:Gu(n,r),i&2048&&Vu(r.alternate,r);break;default:Gu(n,r)}t=t.sibling}}var Ku=8192;function qu(e,t,n){if(e.subtreeFlags&Ku)for(e=e.child;e!==null;)Ju(e,t,n),e=e.sibling}function Ju(e,t,n){switch(e.tag){case 26:qu(e,t,n),e.flags&Ku&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&Zm(n,e)):Qm(n,ju,e.memoizedState,e.memoizedProps));break;case 5:qu(e,t,n),e.flags&Ku&&(e=e.stateNode,(t&335544128)===t&&Zm(n,e));break;case 3:case 4:var r=ju;ju=bm(e.stateNode.containerInfo),qu(e,t,n),ju=r;break;case 22:e.memoizedState===null&&(r=e.alternate,r!==null&&r.memoizedState!==null?(r=Ku,Ku=16777216,qu(e,t,n),Ku=r):qu(e,t,n));break;case 30:if((e.flags&Ku)!==0&&(r=e.memoizedProps.name,r!=null&&r!==`auto`)){var i=e.stateNode;i.paired=null,Ul===null&&(Ul=new Map),Ul.set(r,i)}qu(e,t,n);break;default:qu(e,t,n)}}function Yu(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function Xu(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];du=r,$u(r,e)}Yu(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Zu(e),e=e.sibling}function Zu(e){switch(e.tag){case 0:case 11:case 15:Xu(e),e.flags&2048&&Tl(9,e,e.return);break;case 3:case 12:Xu(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Qu(e)):Xu(e);break;default:Xu(e)}}function Qu(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];du=r,$u(r,e)}Yu(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:Tl(8,t,t.return),Qu(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,Qu(t));break;default:Qu(t)}e=e.sibling}}function $u(e,t){for(;du!==null;){var n=du;switch(n.tag){case 0:case 11:case 15:Tl(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Ra(n.memoizedState.cache)}if(r=n.child,r!==null)r.return=n,du=r;else for(n=e;du!==null;){r=du;var i=r.sibling,a=r.return;if(Su(r),r===n){du=null;break}if(i!==null){i.return=a,du=i;break}du=a}}}var ed={getCacheForType:function(e){var t=ja(F),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return ja(F).controller.signal}},td=typeof WeakMap==`function`?WeakMap:Map,W=0,G=null,K=null,q=0,J=0,nd=null,rd=!1,id=!1,ad=!1,od=0,Y=0,sd=0,cd=0,ld=0,ud=0,dd=0,fd=null,pd=null,md=!1,hd=0,gd=0,_d=1/0,vd=null,yd=null,X=0,bd=null,xd=null,Sd=0,Cd=0,wd=null,Td=null,Ed=null,Dd=null,Od=null,kd=0,Ad=null;function jd(){return W&2&&q!==0?q&-q:T.T===null?Ot():Pf()}function Md(){if(ud===0){if(!(q&536870912)||P){var e=ft;ft<<=1,!(ft&3932160)&&(ft=262144),ud=e}else ud=536870912}return e=Io.current,e!==null&&(e.flags|=32),ud}function Nd(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=Pp(wi(e.memoizedProps,n))),Dd===null&&(Dd=[]),Dd.push(t.bind(null,r))}}function Pd(e,t,n){(e===G&&(J===2||J===9)||e.cancelPendingCommit!==null)&&(Vd(e,0),Rd(e,q,ud,!1)),xt(e,n),W&2&&e===G||(e===G&&(!(W&2)&&(cd|=n),Y===4&&Rd(e,q,ud,!1)),Ef(e))}function Fd(e,t,n){if(W&6)throw Error(i(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||gt(e,t),a=r?Yd(e,t):qd(e,t,!0),o=r;do{if(a===0){id&&!r&&Rd(e,t,0,!1);break}if(n=e.current.alternate,o&&!Ld(n))a=qd(e,t,!1),o=!1;else{if(a===2){if(o=t,e.errorRecoveryDisabledLanes&o)var s=0;else s=e.pendingLanes&-536870913,s=s===0?s&536870912?536870912:0:s;if(s!==0){t=s;e:{var c=e;a=fd;var l=c.current.memoizedState.isDehydrated;if(l&&(Vd(c,s).flags|=256),s=qd(c,s,!1),s!==2&&s!==6){if(ad&&!l){c.errorRecoveryDisabledLanes|=o,cd|=o,a=4;break e}o=pd,pd=a,o!==null&&(pd===null?pd=o:pd.push.apply(pd,o))}a=s}if(o=!1,a!==2)continue}}if(a===1){Vd(e,0),Rd(e,t,0,!0);break}e:{switch(r=e,o=a){case 0:case 1:throw Error(i(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:Rd(r,t,ud,!rd);break e;case 2:pd=null;break;case 3:case 5:break;default:throw Error(i(329))}if((t&62914560)===t&&(a=hd+300-Ze(),10<a)){if(Rd(r,t,ud,!rd),ht(r,0,!0)!==0)break e;Sd=t,r.timeoutHandle=gp(Id.bind(null,r,n,pd,vd,md,t,ud,cd,dd,rd,o,`Throttled`,-0,0),a);break e}Id(r,n,pd,vd,md,t,ud,cd,dd,rd,o,null,-0,0)}break}}while(1);Ef(e)}function Id(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:En},Ul=null,Ju(t,a,d),h&&(m=d,h=e.containerInfo,h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition,h!=null&&(m.count++,m.waitingForViewTransition=!0,m=nh.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?hd-Ze():(a&4194048)===a?gd-Ze():0,m=eh(d,m),m!==null)?(Sd=a,e.cancelPendingCommit=m(nf.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),Rd(e,a,o,!l)):nf(e,t,a,n,r,i,o,s,c,l,u,d)}function Ld(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!Jr(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Rd(e,t,n,r){t=_t(e,t),t&=~ld,t&=~cd,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-k(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&Ct(e,n,t)}function zd(){return W&6?!0:(Df(0,!1),!1)}function Bd(){if(K!==null){if(J===0)var e=K.return;else e=K,Ca=Sa=null,cs(e),uo=null,fo=0,e=K;for(;e!==null;)Cl(e.alternate,e),e=e.return;K=null}}function Vd(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,_p(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),Sd=0,Bd(),G=e,K=n=Vi(e.current,null),q=t,J=0,nd=null,rd=!1,id=gt(e,t),ad=!1,dd=ud=ld=cd=sd=Y=0,pd=fd=null,md=!1,od=_t(e,t),ji(),n}function Hd(e,t){I=null,T.H=_c,t===eo||t===no?(t=co(),J=3):t===to?(t=co(),J=4):J=t===Fc?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,nd=t,K===null&&(Y=1,kc(e,Yi(t,e.current)))}function Ud(){var e=Io.current;return e===null?!0:(q&4194048)===q?Lo===null:(q&62914560)===q||q&536870912?e===Lo:!1}function Wd(){var e=T.H;return T.H=_c,e===null?_c:e}function Gd(){var e=T.A;return T.A=ed,e}function Kd(){Y=4,rd||(q&4194048)!==q&&Io.current!==null||(id=!0),!(sd&0x7ffffff)&&!(cd&0x7ffffff)||G===null||Rd(G,q,ud,!1)}function qd(e,t,n){var r=W;W|=2;var i=Wd(),a=Gd();(G!==e||q!==t)&&(vd=null,Vd(e,t)),t=!1;var o=Y;e:do try{if(J!==0&&K!==null){var s=K,c=nd;switch(J){case 8:Bd(),o=6;break e;case 3:case 2:case 9:case 6:Io.current===null&&(t=!0);var l=J;if(J=0,nd=null,$d(e,s,c,l),n&&id){o=0;break e}break;default:l=J,J=0,nd=null,$d(e,s,c,l)}}Jd(),o=Y;break}catch(t){Hd(e,t)}while(1);return t&&e.shellSuspendCounter++,Ca=Sa=null,W=r,T.H=i,T.A=a,K===null&&(G=null,q=0,ji()),o}function Jd(){for(;K!==null;)Zd(K)}function Yd(e,t){var n=W;W|=2;var r=Wd(),a=Gd();G!==e||q!==t?(vd=null,_d=Ze()+500,Vd(e,t)):id=gt(e,t);e:do try{if(J!==0&&K!==null){t=K;var o=nd;t:switch(J){case 1:J=0,nd=null,$d(e,t,o,1);break;case 2:case 9:if(io(o)){J=0,nd=null,Qd(t);break}t=function(){J!==2&&J!==9||G!==e||(J=7),Ef(e)},o.then(t,t);break e;case 3:J=7;break e;case 4:J=5;break e;case 7:io(o)?(J=0,nd=null,Qd(t)):(J=0,nd=null,$d(e,t,o,7));break;case 5:var s=null;switch(K.tag){case 26:s=K.memoizedState;case 5:case 27:var c=K;if(s?Ym(s):c.stateNode.complete){J=0,nd=null;var l=c.sibling;if(l!==null)K=l;else{var u=c.return;u===null?K=null:(K=u,ef(u))}break t}}J=0,nd=null,$d(e,t,o,5);break;case 6:J=0,nd=null,$d(e,t,o,6);break;case 8:Bd(),Y=6;break e;default:throw Error(i(462))}}Xd();break}catch(t){Hd(e,t)}while(1);return Ca=Sa=null,T.H=r,T.A=a,W=n,K===null?(G=null,q=0,ji(),Y):0}function Xd(){for(;K!==null&&!Ye();)Zd(K)}function Zd(e){var t=hl(e.alternate,e,od);e.memoizedProps=e.pendingProps,t===null?ef(e):K=t}function Qd(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=Yc(n,t,t.pendingProps,t.type,void 0,q);break;case 11:t=Yc(n,t,t.pendingProps,t.type.render,t.ref,q);break;case 5:cs(t);var r=t;r===ua&&(P?(ga(r),r.tag===5&&r.stateNode!=null&&(N=r.stateNode)):(ga(r),P=!0));default:Cl(n,t),t=K=Hi(t,od),t=hl(n,t,od)}e.memoizedProps=e.pendingProps,t===null?ef(e):K=t}function $d(e,t,n,r){Ca=Sa=null,cs(t),uo=null,fo=0;var i=t.return;try{if(Pc(e,i,t,n,q)){Y=1,kc(e,Yi(n,e.current)),K=null;return}}catch(t){if(i!==null)throw K=i,t;Y=1,kc(e,Yi(n,e.current)),K=null;return}t.flags&32768?(P||r===1?e=!0:id||q&536870912?e=!1:(rd=e=!0,(r===2||r===9||r===3||r===6)&&(r=Io.current,r!==null&&r.tag===13&&(r.flags|=16384))),tf(t,e)):ef(t)}function ef(e){var t=e;do{if(t.flags&32768){tf(t,rd);return}e=t.return;var n=xl(t.alternate,t,od);if(n!==null){K=n;return}if(t=t.sibling,t!==null){K=t;return}K=t=e}while(t!==null);Y===0&&(Y=5)}function tf(e,t){do{var n=Sl(e.alternate,e);if(n!==null){n.flags&=32767,K=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){K=e;return}K=e=n}while(e!==null);Y=6,K=null}function nf(e,t,n,r,a,o,s,c,l,u,d,f){e.cancelPendingCommit=null;do df();while(X!==0);if(W&6)throw Error(i(327));if(t!==null){if(t===e.current)throw Error(i(177));e===G&&(K=G=null,q=0),xd=t,bd=e,Sd=n,wd=a,Td=r,rf(e,t,n,s,c,l,f)}}function rf(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(Cd=s,s|=Ai,St(e,n,s,r,i,a),Dd=null,(n&335544064)===n?(Od=Va(e),r=10262):(Od=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,yf(tt,function(){return ff(),null})):(e.callbackNode=null,e.callbackPriority=0),Hl=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=T.T,T.T=null,i=E.p,E.p=2,a=W,W|=4;try{gu(e,t,n)}finally{W=a,E.p=i,T.T=r}}X=1,Hl?Ed=Mp(o,e.containerInfo,Od,sf,cf,of,lf,ff,af,null,null):(sf(),cf(),lf())}function af(e){X!==0&&(0,bd.onRecoverableError)(e,{componentStack:null})}function of(){X===3&&(X=0,Iu(xd,bd),X=4)}function sf(){if(X===1){X=0;var e=bd,t=xd,n=Sd,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=T.T,T.T=null;var i=E.p;E.p=2;var a=W;W|=4;try{pu=mu=!1,Mu(t,e,n),n=cp;var o=ei(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&$r(s.ownerDocument.documentElement,s)){if(c!==null&&ti(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=Qr(s,h),v=Qr(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}gh=!!sp,cp=sp=null}finally{W=a,E.p=i,T.T=r}}e.current=t,X=2}}function cf(){if(X===2){X=0;var e=bd,t=xd,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=T.T,T.T=null;var r=E.p;E.p=2;var i=W;W|=4;try{vu(e,t.alternate,t)}finally{W=i,E.p=r,T.T=n}}X=3}}function lf(){if(X===4||X===3){X=0;var e=Ed;Ed=null,Xe();var t=bd,n=xd,r=Sd,i=Td,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?X=5:(X=0,xd=bd=null,uf(t,t.pendingLanes)),a=t.pendingLanes,a===0&&(yd=null),Dt(r),n=n.stateNode,O&&typeof O.onCommitFiberRoot==`function`)try{O.onCommitFiberRoot(ot,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=T.T,a=E.p,E.p=2,T.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{T.T=n,E.p=a}}if(i=Dd,o=Od,Od=null,i!==null&&(Dd=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)n=(0,i[c])(o),n!==void 0&&e.finished.finally(n);Sd&3&&df(),Ef(t),a=t.pendingLanes,r&261930&&a&42?t===Ad?kd++:(kd=0,Ad=t):(kd=0,Ad=null),Df(0,!1)}}function uf(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,Ra(t)))}function df(){return Ed!==null&&(Ed.skipTransition(),Ed=null),sf(),cf(),lf(),ff()}function ff(){if(X!==5)return!1;var e=bd,t=Cd;Cd=0;var n=Dt(Sd),r=T.T,a=E.p;try{E.p=32>n?32:n,T.T=null,n=wd,wd=null;var o=bd,s=Sd;if(X=0,xd=bd=null,Sd=0,W&6)throw Error(i(331));var c=W;if(W|=4,Zu(o.current),Uu(o,o.current,s,n),W=c,Df(0,!1),O&&typeof O.onPostCommitFiberRoot==`function`)try{O.onPostCommitFiberRoot(ot,o)}catch{}return!0}finally{E.p=a,T.T=r,uf(e,t)}}function pf(e,t,n){t=Yi(n,t),t=jc(e.stateNode,t,2),e=Co(e,t,2),e!==null&&(xt(e,2),Ef(e))}function Z(e,t,n){if(e.tag===3)pf(e,e,n);else for(;t!==null;){if(t.tag===3){pf(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(yd===null||!yd.has(r))){e=Yi(n,e),n=Mc(2),r=Co(t,n,2),r!==null&&(Nc(n,r,t,e),xt(r,2),Ef(r));break}}t=t.return}}function mf(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new td;var i=new Set;r.set(t,i)}else i=r.get(t),i===void 0&&(i=new Set,r.set(t,i));i.has(n)||(ad=!0,i.add(n),e=hf.bind(null,e,t,n),t.then(e,e))}function hf(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,G===e&&(q&n)===n&&(Y===4||Y===3&&(q&62914560)===q&&300>Ze()-hd?W&2?ld|=n:Vd(e,0):ld|=n,dd===q&&(dd=0)),Ef(e)}function gf(e,t){t===0&&(t=yt()),e=Pi(e,t),e!==null&&(xt(e,t),Ef(e))}function _f(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),gf(e,n)}function vf(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,a=e.memoizedState;a!==null&&(n=a.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(i(314))}r!==null&&r.delete(t),gf(e,n)}function yf(e,t){return qe(e,t)}var bf=null,xf=null,Sf=!1,Cf=!1,wf=!1,Tf=0;function Ef(e){e!==xf&&e.next===null&&(xf===null?bf=xf=e:xf=xf.next=e),Cf=!0,Sf||(Sf=!0,Nf())}function Df(e,t){if(!wf&&Cf){wf=!0;do for(var n=!1,r=bf;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-k(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,Mf(r,a))}else a=q,a=ht(r,r===G?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),!(a&3)||gt(r,a)||(n=!0,Mf(r,a))}r=r.next}while(n);wf=!1}}function Of(){kf()}function kf(){Cf=Sf=!1;var e=0;Tf!==0&&hp()&&(e=Tf);for(var t=Ze(),n=null,r=bf;r!==null;){var i=r.next,a=Af(r,t);a===0?(r.next=null,n===null?bf=i:n.next=i,i===null&&(xf=n)):(n=r,(e!==0||a&3)&&(Cf=!0)),r=i}X!==0&&X!==5||Df(e,!1),Tf!==0&&(Tf=0)}function Af(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-k(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=vt(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=G,n=q,n=ht(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(J===2||J===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&Je(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||gt(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(r!==null&&Je(r),Dt(n)){case 2:case 8:n=et;break;case 32:n=tt;break;case 268435456:n=rt;break;default:n=tt}return r=jf.bind(null,e),n=qe(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&Je(r),e.callbackPriority=2,e.callbackNode=null,2}function jf(e,t){if(X!==0&&X!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(df()&&e.callbackNode!==n)return null;var r=q;return r=ht(e,e===G?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r===0?null:(Fd(e,r,t),Af(e,Ze()),e.callbackNode!=null&&e.callbackNode===n?jf.bind(null,e):null)}function Mf(e,t){if(df())return null;Fd(e,t,!0)}function Nf(){bp(function(){W&6?qe($e,Of):kf()})}function Pf(){if(Tf===0){var e=Wa;e===0&&(e=dt,dt<<=1,!(dt&261888)&&(dt=256)),Tf=e}return Tf}function Ff(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:Tn(e)}function If(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=Ff((i[Mt]||null).action),o=r.submitter;o&&(t=(t=o[Mt]||null)?Ff(t.formAction):o.getAttribute(`formAction`),t!==null&&(a=t,o=null));var s=new qn(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(Tf!==0){var e=new FormData(i,o);rc(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),rc(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var Lf=0;Lf<xi.length;Lf++){var Rf=xi[Lf];Si(Rf.toLowerCase(),`on`+(Rf[0].toUpperCase()+Rf.slice(1)))}Si(pi,`onAnimationEnd`),Si(mi,`onAnimationIteration`),Si(hi,`onAnimationStart`),Si(`dblclick`,`onDoubleClick`),Si(`focusin`,`onFocus`),Si(`focusout`,`onBlur`),Si(gi,`onTransitionRun`),Si(_i,`onTransitionStart`),Si(vi,`onTransitionCancel`),Si(yi,`onTransitionEnd`),Yt(`onMouseEnter`,[`mouseout`,`mouseover`]),Yt(`onMouseLeave`,[`mouseout`,`mouseover`]),Yt(`onPointerEnter`,[`pointerout`,`pointerover`]),Yt(`onPointerLeave`,[`pointerout`,`pointerover`]),Jt(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),Jt(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),Jt(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),Jt(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),Jt(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),Jt(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var zf=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),Bf=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(zf));function Vf(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){Di(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){Di(e)}i.currentTarget=null,a=c}}}}function Q(e,t){var n=t[Pt];n===void 0&&(n=t[Pt]=new Set);var r=e+`__bubble`;n.has(r)||(Gf(t,e,2,!1),n.add(r))}function Hf(e,t,n){var r=0;t&&(r|=4),Gf(n,e,r,t)}var Uf=`_reactListening`+Math.random().toString(36).slice(2);function Wf(e){if(!e[Uf]){e[Uf]=!0,Kt.forEach(function(t){t!==`selectionchange`&&(Bf.has(t)||Hf(t,!1,e),Hf(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Uf]||(t[Uf]=!0,Hf(`selectionchange`,!1,t))}}function Gf(e,t,n,r){switch(Ch(t)){case 2:var i=_h;break;case 8:i=vh;break;default:i=yh}n=i.bind(null,t,n,e),i=void 0,!In||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function Kf(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var c=r.stateNode.containerInfo;if(c===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&s.stateNode.containerInfo===i)return;s=s.return}for(;c!==null;){if(s=Vt(c),s===null)return;if(l=s.tag,l===5||l===6||l===26||l===27){r=a=s;continue e}c=c.parentNode}}r=r.return}Nn(function(){var r=a,i=On(n),s=[];e:{var c=bi.get(e);if(c!==void 0){var l=qn,u=e;switch(e){case`keypress`:if(Hn(n)===0)break e;case`keydown`:case`keyup`:l=dr;break;case`focusin`:u=`focus`,l=nr;break;case`focusout`:u=`blur`,l=nr;break;case`beforeblur`:case`afterblur`:l=nr;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=er;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=tr;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=mr;break;case pi:case mi:case hi:l=rr;break;case yi:l=M;break;case`scroll`:case`scrollend`:l=Yn;break;case`wheel`:l=hr;break;case`copy`:case`cut`:case`paste`:l=ir;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=fr;break;case`submit`:l=pr;break;case`toggle`:case`beforetoggle`:l=gr}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?c===null?null:c+`Capture`:c;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||h===null||p===null||(g=Pn(m,p),g!=null&&d.push(qf(m,g,h))),f)break;m=m.return}0<d.length&&(c=new l(c,u,null,n,i),s.push({event:c,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,c=e===`mouseout`||e===`pointerout`,l&&n!==Dn&&(u=n.relatedTarget||n.fromElement)&&(Vt(u)||u[Nt]))break e;(c||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,c?(l=n.relatedTarget||n.toElement,c=r,l=l?Vt(l):null,l!==null&&(f=o(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(c=null,l=r),c!==l&&(d=er,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=fr,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=c==null?u:Ut(c),h=l==null?u:Ut(l),u=new d(g,m+`leave`,c,n,i),u.target=f,u.relatedTarget=h,g=null,Vt(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=c&&l?ne(c,l,Yf):null,c!==null&&Xf(s,u,c,d,!1),l!==null&&f!==null&&Xf(s,f,l,d,!0)))}e:{if(c=r?Ut(r):window,l=c.nodeName&&c.nodeName.toLowerCase(),l===`select`||l===`input`&&c.type===`file`)var _=Ir;else if(Ar(c)){if(Lr)_=Kr;else{_=Wr;var v=Ur}}else l=c.nodeName,!l||l.toLowerCase()!==`input`||c.type!==`checkbox`&&c.type!==`radio`?r&&Sn(r.elementType)&&(_=Ir):_=Gr;if(_&&=_(e,r)){jr(s,_,n,i);break e}v&&v(e,c,r)}switch(v=r?Ut(r):window,e){case`focusin`:(Ar(v)||v.contentEditable===`true`)&&(ri=v,ii=r,ai=null);break;case`focusout`:ai=ii=ri=null;break;case`mousedown`:oi=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:oi=!1,si(s,n,i);break;case`selectionchange`:if(ni)break;case`keydown`:case`keyup`:si(s,n,i)}var y;if(vr)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else Er?wr(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(xr&&n.locale!==`ko`&&(Er||b!==`onCompositionStart`?b===`onCompositionEnd`&&Er&&(y=Vn()):(Rn=i,zn=`value`in Rn?Rn.value:Rn.textContent,Er=!0)),v=Jf(r,b),0<v.length&&(b=new ar(b,e,null,n,i),s.push({event:b,listeners:v}),y?b.data=y:(y=Tr(n),y!==null&&(b.data=y)))),(y=br?Dr(e,n):Or(e,n))&&(b=Jf(r,`onBeforeInput`),0<b.length&&(v=new ar(`onBeforeInput`,`beforeinput`,null,n,i),s.push({event:v,listeners:b}),v.data=y)),If(s,e,r,n,i)}Vf(s,t)})}function qf(e,t,n){return{instance:e,listener:t,currentTarget:n}}function Jf(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if(i=i.tag,i!==5&&i!==26&&i!==27||a===null||(i=Pn(e,n),i!=null&&r.unshift(qf(e,i,a)),i=Pn(e,t),i!=null&&r.push(qf(e,i,a))),e.tag===3)return r;e=e.return}return[]}function Yf(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function Xf(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=Pn(n,a),l!=null&&o.unshift(qf(n,l,c))):i||(l=Pn(n,a),l!=null&&o.push(qf(n,l,c)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var Zf=/\r\n?/g,Qf=/\u0000|\uFFFD/g;function $f(e){return(typeof e==`string`?e:``+e).replace(Zf,`
`).replace(Qf,``)}function ep(e,t){return t=$f(t),$f(e)===t}function $(e,t,n,r,a,o){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||vn(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&vn(e,``+r);else return;break;case`className`:nn(e,`class`,r);break;case`tabIndex`:nn(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:nn(e,n,r);break;case`style`:xn(e,r,o);return;case`data`:if(t!==`object`){nn(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=Tn(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof o==`function`&&(n===`formAction`?(t!==`input`&&$(e,t,`name`,a.name,a,null),$(e,t,`formEncType`,a.formEncType,a,null),$(e,t,`formMethod`,a.formMethod,a,null),$(e,t,`formTarget`,a.formTarget,a,null)):($(e,t,`encType`,a.encType,a,null),$(e,t,`method`,a.method,a,null),$(e,t,`target`,a.target,a,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=Tn(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=En);return;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));o?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=Tn(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Q(`beforetoggle`,e),Q(`toggle`,e),tn(e,`popover`,r);break;case`xlinkActuate`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:rn(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:rn(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:rn(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:rn(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:tn(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=Cn.get(n)||n,tn(e,n,r);else return}j=!0}function tp(e,t,n,r,a,o){switch(n){case`style`:xn(e,r,o);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));o?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)vn(e,r);else if(typeof r==`number`||typeof r==`bigint`)vn(e,``+r);else return;break;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=En);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!qt.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(a=n.endsWith(`Capture`),o=n.slice(2,a?n.length-7:void 0),t=e[Mt]||null,t=t==null?null:t[n],typeof t==`function`&&e.removeEventListener(o,t,a),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(o,r,a);break e}j=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):tn(e,n,r)}return}j=!0}function np(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Q(`error`,e),Q(`load`,e);var r=!1,a=!1,o;for(o in n)if(n.hasOwnProperty(o)){var s=n[o];if(s!=null)switch(o){case`src`:r=!0;break;case`srcSet`:a=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:$(e,t,o,s,n,null)}}a&&$(e,t,`srcSet`,n.srcSet,n,null),r&&$(e,t,`src`,n.src,n,null);return;case`input`:Q(`invalid`,e);var c=o=s=a=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:a=d;break;case`type`:s=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:o=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(i(137,t));break;default:$(e,t,r,d,n,null)}}pn(e,o,c,l,u,s,a,!1);return;case`select`:for(a in Q(`invalid`,e),r=s=o=null,n)if(n.hasOwnProperty(a)&&(c=n[a],c!=null))switch(a){case`value`:o=c;break;case`defaultValue`:s=c;break;case`multiple`:r=c;default:$(e,t,a,c,n,null)}t=o,n=s,e.multiple=!!r,t==null?n!=null&&hn(e,!!r,n,!0):hn(e,!!r,t,!1);return;case`textarea`:for(s in Q(`invalid`,e),o=a=r=null,n)if(n.hasOwnProperty(s)&&(c=n[s],c!=null))switch(s){case`value`:r=c;break;case`defaultValue`:a=c;break;case`children`:o=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(i(91));break;default:$(e,t,s,c,n,null)}_n(e,r,a,o);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l],r!=null)&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:$(e,t,l,r,n,null));return;case`dialog`:Q(`beforetoggle`,e),Q(`toggle`,e),Q(`cancel`,e),Q(`close`,e);break;case`iframe`:case`object`:Q(`load`,e);break;case`video`:case`audio`:for(r=0;r<zf.length;r++)Q(zf[r],e);break;case`image`:Q(`error`,e),Q(`load`,e);break;case`details`:Q(`toggle`,e);break;case`embed`:case`source`:case`link`:Q(`error`,e),Q(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u],r!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:$(e,t,u,r,n,null)}return;default:if(Sn(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d],r!==void 0&&tp(e,t,d,r,n,void 0));return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c],r!=null&&$(e,t,c,r,n,null))}var rp={};function ip(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var a=null,o=null,s=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||$(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(j=!0),o=m;break;case`name`:m!==f&&(j=!0),a=m;break;case`checked`:m!==f&&(j=!0),u=m;break;case`defaultChecked`:m!==f&&(j=!0),d=m;break;case`value`:m!==f&&(j=!0),s=m;break;case`defaultValue`:m!==f&&(j=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(i(137,t));break;default:m!==f&&$(e,t,p,m,r,f)}}fn(e,s,c,l,u,d,o,a);return;case`select`:for(o in m=s=c=p=null,n)if(l=n[o],n.hasOwnProperty(o)&&l!=null)switch(o){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(o)||$(e,t,o,null,r,l)}for(a in r)if(o=r[a],l=n[a],r.hasOwnProperty(a)&&(o!=null||l!=null))switch(a){case`value`:o!==l&&(j=!0),p=o;break;case`defaultValue`:o!==l&&(j=!0),c=o;break;case`multiple`:o!==l&&(j=!0),s=o;default:o!==l&&$(e,t,a,o,r,l)}t=c,n=s,r=m,p==null?!!r!=!!n&&(t==null?hn(e,!!n,n?[]:``,!1):hn(e,!!n,t,!0)):hn(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(a=n[c],n.hasOwnProperty(c)&&a!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:$(e,t,c,null,r,a)}for(s in r)if(a=r[s],o=n[s],r.hasOwnProperty(s)&&(a!=null||o!=null))switch(s){case`value`:a!==o&&(j=!0),p=a;break;case`defaultValue`:a!==o&&(j=!0),m=a;break;case`children`:break;case`dangerouslySetInnerHTML`:if(a!=null)throw Error(i(91));break;default:a!==o&&$(e,t,s,a,r,o)}gn(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:$(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(j=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):$(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&$(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(i(137,t));break;default:$(e,t,u,p,r,m)}return;default:if(Sn(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&tp(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||tp(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&$(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||$(e,t,f,p,r,m)}function ap(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function op(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&ap(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&ap(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==`number`)?e:5}var sp=null,cp=null;function lp(e){return e.nodeType===9?e:e.ownerDocument}function up(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function dp(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function fp(e,t,n,r){return n=lp(n).createElement(e),n[jt]=r,n[Mt]=t,np(n,e,t),A(n),n}function pp(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var mp=null;function hp(){var e=window.event;return e&&e.type===`popstate`?e!==mp&&(mp=e,!0):(mp=null,!1)}var gp=typeof setTimeout==`function`?setTimeout:void 0,_p=typeof clearTimeout==`function`?clearTimeout:void 0,vp=typeof Promise==`function`?Promise:void 0,yp=typeof requestAnimationFrame==`function`?requestAnimationFrame:gp,bp=typeof queueMicrotask==`function`?queueMicrotask:vp===void 0?gp:function(e){return vp.resolve(null).then(e).catch(xp)};function xp(e){setTimeout(function(){throw e})}function Sp(e){return e===`head`}function Cp(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if(n=i.data,n===`/$`||n===`/&`){if(r===0){e.removeChild(i),Hh(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)_m(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,_m(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[Rt]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&_m(e.ownerDocument.body)}n=i}while(n);Hh(t)}function wp(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if(n=r.data,n===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function Tp(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),n=getComputedStyle(e),n.display===`inline`){if(t=e.getClientRects(),t.length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function Ep(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,n=t.margin,n==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function Dp(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function Op(e){return Dp(e.getBoundingClientRect(),getComputedStyle(e),e)}function kp(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return Dp(t,n,e)}function Ap(e){return e.documentElement.clientHeight}function jp(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Mp(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(Ap(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if(u+=Xm(f),u>$m){s.length=o;break}f=new Promise(jp.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),s=getComputedStyle(r.target,r.pseudoElement),s.width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function Np(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}Np.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:w({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Np.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},Np.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function Pp(e){return{name:e,group:new Np(`group`,e),imagePair:new Np(`image-pair`,e),old:new Np(`old`,e),new:new Np(`new`,e)}}function Fp(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}Fp.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null,r!==null&&r.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(Bp(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=Rp(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),h(this._fragmentFiber.child,!1,Ip,e,s,r)}this._eventListeners=a}};function Ip(e,t,n,r){return b(e).addEventListener(t,n,r),!1}Fp.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=Bp(r,e,t,n),t!==-1)){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=Rp(i.optionsOrUseCapture),h(this._fragmentFiber.child,!1,Lp,e,n,i),r.splice(t,1),a!==null&&a()}};function Lp(e,t,n,r){return b(e).removeEventListener(t,n,r),!1}function Rp(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function zp(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function Bp(e,t,n,r){if(e.length===0)return-1;r=zp(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&zp(a.optionsOrUseCapture)===r)return i}return-1}Fp.prototype.dispatchEvent=function(e){var t=g(this._fragmentFiber);if(t===null)return!0;t=b(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,Rp(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,Rp(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},Fp.prototype.focus=function(e){h(this._fragmentFiber.child,!0,Vp,e,void 0,void 0)};function Vp(e,t){return e.tag!==6&&(e=b(e),pm(e,t))}Fp.prototype.focusLast=function(e){var t=[];h(this._fragmentFiber.child,!0,Hp,t,void 0,void 0);for(var n=t.length-1;0<=n&&!Vp(t[n],e);n--);};function Hp(e,t){return t.push(e),!1}Fp.prototype.blur=function(){var e=g(this._fragmentFiber);e!==null&&(e=b(e),e=lp(e).activeElement,e!==null&&h(this._fragmentFiber.child,!1,Up,e,void 0,void 0))};function Up(e,t){return e.tag!==6&&(e=b(e),e===t||e.contains(t)?(t.blur(),!0):!1)}Fp.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),h(this._fragmentFiber.child,!1,Wp,e,void 0,void 0)};function Wp(e,t){return e.tag===6||(e=b(e),t.observe(e)),!1}Fp.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),h(this._fragmentFiber.child,!1,Gp,e,void 0,void 0);for(var n=t=0;n<Kp.length;n++){var r=Kp[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):Kp[t++]=r}Kp.length=t}};function Gp(e,t){return e.tag===6||(e=b(e),t.unobserve(e)),!1}var Kp=[],qp=!1;function Jp(e,t,n){Kp.push({fragmentInstance:e,observer:t,instance:n}),qp||(qp=!0,mm(function(){qp=!1;var e=Kp;Kp=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}Fp.prototype.getClientRects=function(){var e=[];return h(this._fragmentFiber.child,!1,Yp,e,void 0,void 0),e};function Yp(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=b(e),t.push.apply(t,e.getClientRects());return!1}Fp.prototype.getRootNode=function(e){var t=g(this._fragmentFiber);return t===null?this:b(t).getRootNode(e)},Fp.prototype.compareDocumentPosition=function(e){var t=g(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];h(this._fragmentFiber.child,!1,Hp,n,void 0,void 0);var r=b(t);if(n.length===0){if(n=r,_(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&(n=v(t)[1],n===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=b(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=b(n[0]),i=b(n[n.length-1]);var a=_(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Xp(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Xp(e,t,n,r,i){var a=Vt(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=g(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&(t=ne(n,a,C),t===null?t=!1:(h(t,!0,te,a,n),a=x,x=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&(t=ne(r,a,C),t===null?t=!1:(h(t,!0,S,a,r),a=x,ee=x=null,t=a!==null)),t):!1}function Zp(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}Fp.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(i(566));var t=[];h(this._fragmentFiber.child,!1,Hp,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=v(this._fragmentFiber);if(r=n?r[1]||r[0]||g(this._fragmentFiber):r[0]||r[1],r===null)return;if(r.tag===6){e=b(r),Zp(e,n);return}if(r=b(r),r.nodeType!==9){if(r.nodeType===11){n=`host`in r?r.host:null,n!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var a=t[r];a.tag===6?(a=b(a),Zp(a,n)):b(a).scrollIntoView(e),r+=n?-1:1}};function Qp(e,t){return e=b(e),$p(e,t),!1}function $p(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function em(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,Rp(i.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(n){for(var r=0,i=0;i<Kp.length;i++){var a=Kp[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(Kp[r++]=a)}Kp.length=r,n.observe(e)}),$p(e,t))}function tm(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,Rp(i.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?Jp(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function nm(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:nm(n),Bt(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function rm(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[Rt])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if(a=e.getAttribute(`rel`),a===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(a=e.getAttribute(`src`),(a!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if(e=lm(e.nextSibling),e===null)break}return null}function im(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=lm(e.nextSibling),e===null))return null;return e}function am(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=lm(e.nextSibling),e===null))return null;return e}function om(e){return e.data===`$?`||e.data===`$~`}function sm(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function cm(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function lm(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var um=null;function dm(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return lm(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function fm(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function pm(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function mm(e){yp(function(){yp(function(t){return e(t)})})}function hm(e,t,n){switch(t=lp(n),e){case`html`:if(e=t.documentElement,!e)throw Error(i(452));return e;case`head`:if(e=t.head,!e)throw Error(i(453));return e;case`body`:if(e=t.body,!e)throw Error(i(454));return e;default:throw Error(i(451))}}function gm(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&$(e,t,r,null,rp,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===En&&(e.onclick=null),Bt(e)}function _m(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);Bt(e)}var vm=new Map,ym=new Set;function bm(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var xm=E.d;E.d={f:Sm,r:Cm,D:Em,C:Dm,L:Om,m:km,X:jm,S:Am,M:Mm};function Sm(){var e=xm.f(),t=zd();return e||t}function Cm(e){var t=Ht(e);t!==null&&t.tag===5&&t.type===`form`?ac(t):xm.r(e)}var wm=typeof document>`u`?null:document;function Tm(e,t,n){var r=wm;if(r&&typeof t==`string`&&t){var i=dn(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),ym.has(i)||(ym.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),np(t,`link`,e),A(t),r.head.appendChild(t)))}}function Em(e){xm.D(e),Tm(`dns-prefetch`,e,null)}function Dm(e,t){xm.C(e,t),Tm(`preconnect`,e,t)}function Om(e,t,n){xm.L(e,t,n);var r=wm;if(r&&e&&t){var i=`link[rel="preload"][as="`+dn(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+dn(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+dn(n.imageSizes)+`"]`)):i+=`[href="`+dn(e)+`"]`;var a=i;switch(t){case`style`:a=Pm(e);break;case`script`:a=Rm(e)}if(!(vm.has(a)||(e=w({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),vm.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(Fm(a))||t===`script`&&r.querySelector(zm(a))))){var o=r.createElement(`link`);np(o,`link`,e),t===`style`&&(o[zt]=!0,o.onload=o.onerror=function(){Gt(o)}),A(o),r.head.appendChild(o)}}}function km(e,t){xm.m(e,t);var n=wm;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+dn(r)+`"][href="`+dn(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=Rm(e)}if(!vm.has(a)&&(e=w({rel:`modulepreload`,href:e},t),vm.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(zm(a)))return}r=n.createElement(`link`),np(r,`link`,e),A(r),n.head.appendChild(r)}}}function Am(e,t,n){xm.S(e,t,n);var r=wm;if(r&&e){var i=Wt(r).hoistableStyles,a=Pm(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(Fm(a)))s.loading=5;else{e=w({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=vm.get(a))&&Hm(e,n);var c=o=r.createElement(`link`);A(c),np(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,Vm(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}}function jm(e,t){xm.X(e,t);var n=wm;if(n&&e){var r=Wt(n).hoistableScripts,i=Rm(e),a=r.get(i);a||(a=n.querySelector(zm(i)),a||(e=w({src:e,async:!0},t),(t=vm.get(i))&&Um(e,t),a=n.createElement(`script`),A(a),np(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function Mm(e,t){xm.M(e,t);var n=wm;if(n&&e){var r=Wt(n).hoistableScripts,i=Rm(e),a=r.get(i);a||(a=n.querySelector(zm(i)),a||(e=w({src:e,async:!0,type:`module`},t),(t=vm.get(i))&&Um(e,t),a=n.createElement(`script`),A(a),np(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function Nm(e,t,n,r){var a=(a=Ne.current)?bm(a):null;if(!a)throw Error(i(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=Pm(n.href),t=Wt(a).hoistableStyles,r=t.get(n),r||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=Pm(n.href);var o=Wt(a).hoistableStyles,s=o.get(e);if(s||(a=a.ownerDocument||a,s={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},o.set(e,s),(o=a.querySelector(Fm(e)))?o._p||(s.instance=o,s.state.loading=5):(o=vm.get(e),o||(o={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},vm.set(e,o)),Lm(a,e,o,s.state))),t&&r===null)throw Error(i(528,``));return s}if(t&&r!==null)throw Error(i(529,``));return null;case`script`:return t=n.async,n=n.src,typeof n==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=Rm(n),t=Wt(a).hoistableScripts,r=t.get(n),r||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(i(444,e))}}function Pm(e){return`href="`+dn(e)+`"`}function Fm(e){return`link[rel="stylesheet"][`+e+`]`}function Im(e){return w({},e,{"data-precedence":e.precedence,precedence:null})}function Lm(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[zt]){r.loading=1;return}}else t=e.createElement(`link`),t[zt]=!0,t.onload=t.onerror=Gt.bind(null,t),np(t,`link`,n),A(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function Rm(e){return`[src="`+dn(e)+`"]`}function zm(e){return`script[async]`+e}function Bm(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+dn(n.href)+`"]`);if(r)return t.instance=r,A(r),r;var a=w({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),A(r),np(r,`style`,a),Vm(r,n.precedence,e),t.instance=r;case`stylesheet`:a=Pm(n.href);var o=e.querySelector(Fm(a));if(o)return t.state.loading|=4,t.instance=o,A(o),o;r=Im(n),(a=vm.get(a))&&Hm(r,a),o=(e.ownerDocument||e).createElement(`link`),A(o);var s=o;return s._p=new Promise(function(e,t){s.onload=e,s.onerror=t}),np(o,`link`,r),t.state.loading|=4,Vm(o,n.precedence,e),t.instance=o;case`script`:return o=Rm(n.src),(a=e.querySelector(zm(o)))?(t.instance=a,A(a),a):(r=n,(a=vm.get(o))&&(r=w({},n),Um(r,a)),e=e.ownerDocument||e,a=e.createElement(`script`),A(a),np(a,`link`,r),e.head.appendChild(a),t.instance=a);case`void`:return null;default:throw Error(i(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,Vm(r,n.precedence,e));return t.instance}function Vm(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function Hm(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Um(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var Wm=null;function Gm(e,t,n){if(Wm===null){var r=new Map,i=Wm=new Map;i.set(n,r)}else i=Wm,r=i.get(n),r||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[Rt]||a[jt]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function Km(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function qm(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function Jm(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function Ym(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function Xm(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function Zm(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=Xm(t),e.suspenseyImages.push(t)),e=rh.bind(e),t.decode().then(e,e))}function Qm(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=Pm(r.href),a=t.querySelector(Fm(i));if(a){t=a._p,typeof t==`object`&&t&&typeof t.then==`function`&&(e.count++,e=nh.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,A(a);return}a=t.ownerDocument||t,r=Im(r),(i=vm.get(i))&&Hm(r,i),a=a.createElement(`link`),A(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),np(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=nh.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var $m=0;function eh(e,t){return e.stylesheets&&e.count===0&&ah(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&ah(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&$m===0&&($m=62500*op());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&ah(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>$m?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function th(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)ah(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function nh(){this.count--,th(this)}function rh(){this.imgCount--,th(this)}var ih=null;function ah(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,ih=new Map,t.forEach(oh,e),ih=null,nh.call(e))}function oh(e,t){if(!(t.state.loading&4)){var n=ih.get(e);if(n)var r=n.get(null);else{n=new Map,ih.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),a=n.get(o)||r,a===r&&n.set(null,i),n.set(o,i),this.count++,r=nh.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(i,e.firstChild)),t.state.loading|=4}}var sh={$$typeof:ue,Provider:null,Consumer:null,_currentValue:Ee,_currentValue2:Ee,_threadCount:0};function ch(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=bt(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=bt(0),this.hiddenUpdates=bt(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function lh(e,t,n,r,i,a,o,s,c,l,u,d){return e=new ch(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=zi(3,null,null,t),e.current=a,a.stateNode=e,t=La(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},bo(a),e}function uh(e){return e?e=Li:Li}function dh(e,t,n,r,i,a){i=uh(i),r.context===null?r.context=i:r.pendingContext=i,r=So(t),r.payload={element:n},a=a===void 0?null:a,a!==null&&(r.callback=a),n=Co(e,r,t),n!==null&&(Pd(n,e,t),wo(n,e,t))}function fh(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function ph(e,t){fh(e,t),(e=e.alternate)&&fh(e,t)}function mh(e){if(e.tag===13||e.tag===31){var t=Pi(e,67108864);t!==null&&Pd(t,e,67108864),ph(e,67108864)}}function hh(e){if(e.tag===13||e.tag===31){var t=jd();t=Et(t);var n=Pi(e,t);n!==null&&Pd(n,e,t),ph(e,t)}}var gh=!0;function _h(e,t,n,r){var i=T.T;T.T=null;var a=E.p;try{E.p=2,yh(e,t,n,r)}finally{E.p=a,T.T=i}}function vh(e,t,n,r){var i=T.T;T.T=null;var a=E.p;try{E.p=8,yh(e,t,n,r)}finally{E.p=a,T.T=i}}function yh(e,t,n,r){if(gh){var i=bh(r);if(i===null)Kf(e,t,r,xh,n),Mh(e,r);else if(Ph(i,e,t,n,r))r.stopPropagation();else if(Mh(e,r),t&4&&-1<jh.indexOf(e)){for(;i!==null;){var a=Ht(i);if(a!==null)switch(a.tag){case 3:if(a=a.stateNode,a.current.memoizedState.isDehydrated){var o=mt(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-k(o);s.entanglements[1]|=c,o&=~c}Ef(a),!(W&6)&&(_d=Ze()+500,Df(0,!1))}}break;case 31:case 13:s=Pi(a,2),s!==null&&Pd(s,a,2),zd(),ph(a,2)}if(a=bh(r),a===null&&Kf(e,t,r,xh,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else Kf(e,t,r,null,n)}}function bh(e){return e=On(e),Sh(e)}var xh=null;function Sh(e){if(xh=null,e=Vt(e),e!==null){var t=o(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=s(t),e!==null)return e;e=null}else if(n===31){if(e=c(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return xh=e,null}function Ch(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(Qe()){case $e:return 2;case et:return 8;case tt:case nt:return 32;case rt:return 268435456;default:return 32}default:return 32}}var wh=!1,Th=null,Eh=null,Dh=null,Oh=new Map,kh=new Map,Ah=[],jh=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function Mh(e,t){switch(e){case`focusin`:case`focusout`:Th=null;break;case`dragenter`:case`dragleave`:Eh=null;break;case`mouseover`:case`mouseout`:Dh=null;break;case`pointerover`:case`pointerout`:Oh.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:kh.delete(t.pointerId)}}function Nh(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=Ht(t),t!==null&&mh(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function Ph(e,t,n,r,i){switch(t){case`focusin`:return Th=Nh(Th,e,t,n,r,i),!0;case`dragenter`:return Eh=Nh(Eh,e,t,n,r,i),!0;case`mouseover`:return Dh=Nh(Dh,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return Oh.set(a,Nh(Oh.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,kh.set(a,Nh(kh.get(a)||null,e,t,n,r,i)),!0}return!1}function Fh(e){var t=Vt(e.target);if(t!==null){var n=o(t);if(n!==null){if(t=n.tag,t===13){if(t=s(n),t!==null){e.blockedOn=t,kt(e.priority,function(){hh(n)});return}}else if(t===31){if(t=c(n),t!==null){e.blockedOn=t,kt(e.priority,function(){hh(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Ih(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=bh(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Dn=r,n.target.dispatchEvent(r),Dn=null}else return t=Ht(n),t!==null&&mh(t),e.blockedOn=n,!1;t.shift()}return!0}function Lh(e,t,n){Ih(e)&&n.delete(t)}function Rh(){wh=!1,Th!==null&&Ih(Th)&&(Th=null),Eh!==null&&Ih(Eh)&&(Eh=null),Dh!==null&&Ih(Dh)&&(Dh=null),Oh.forEach(Lh),kh.forEach(Lh)}function zh(e,n){e.blockedOn===n&&(e.blockedOn=null,wh||(wh=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,Rh)))}var Bh=null;function Vh(e){Bh!==e&&(Bh=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){Bh===e&&(Bh=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(Sh(r||n)===null)continue;break}var a=Ht(n);a!==null&&(e.splice(t,3),t-=3,rc(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function Hh(e){function t(t){return zh(t,e)}Th!==null&&zh(Th,e),Eh!==null&&zh(Eh,e),Dh!==null&&zh(Dh,e),Oh.forEach(t),kh.forEach(t);for(var n=0;n<Ah.length;n++){var r=Ah[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<Ah.length&&(n=Ah[0],n.blockedOn===null);)Fh(n),n.blockedOn===null&&Ah.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[Mt]||null;if(typeof a==`function`)o||Vh(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[Mt]||null)s=o.formAction;else if(Sh(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),Vh(n)}}}function Uh(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function Wh(e){this._internalRoot=e}Gh.prototype.render=Wh.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(i(409));dh(t.current,jd(),e,t,null,null)},Gh.prototype.unmount=Wh.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;dh(e.current,2,null,e,null,null),zd(),t[Nt]=null}};function Gh(e){this._internalRoot=e}Gh.prototype.unstable_scheduleHydration=function(e){if(e){var t=Ot();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Ah.length&&t!==0&&t<Ah[n].priority;n++);Ah.splice(n,0,e),n===0&&Fh(e)}};var Kh=n.version;if(Kh!==`19.3.1`)throw Error(i(527,Kh,`19.3.1`));E.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(i(188)):(e=Object.keys(e).join(`,`),Error(i(268,e)));return e=d(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var qh={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:T,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var Jh=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Jh.isDisabled&&Jh.supportsFiber)try{ot=Jh.inject(qh),O=Jh}catch{}}e.createRoot=function(e,t){if(!a(e))throw Error(i(299));var n=!1,r=``,o=Ec,s=Dc,c=Oc;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(o=t.onUncaughtError),t.onCaughtError!==void 0&&(s=t.onCaughtError),t.onRecoverableError!==void 0&&(c=t.onRecoverableError)),t=lh(e,1,!1,null,null,n,r,null,o,s,c,Uh),e[Nt]=t.current,Wf(e),new Wh(t)}})),g=o(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=h()})),_=c(u(),1),v=/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i,y=/^[\\/]{2}/;function b(e,t){return t+e.replace(/\\/g,`/`)}var x=`popstate`;function ee(e){return typeof e==`object`&&!!e&&`pathname`in e&&`search`in e&&`hash`in e&&`state`in e&&`key`in e}function te(e={}){function t(e,t){let n=t.state?.masked,{pathname:r,search:i,hash:a}=n||e.location;return re(``,{pathname:r,search:i,hash:a},t.state&&t.state.usr||null,t.state&&t.state.key||`default`,n?{pathname:e.location.pathname,search:e.location.search,hash:e.location.hash}:void 0)}function n(e,t){return typeof t==`string`?t:ie(t)}return oe(t,n,null,e)}function S(e,t){if(e===!1||e==null)throw Error(t)}function C(e,t){if(!e){typeof console<`u`&&console.warn(t);try{throw Error(t)}catch{}}}function ne(){return Math.random().toString(36).substring(2,10)}function w(e,t){return{usr:e.state,key:e.key,idx:t,masked:e.mask?{pathname:e.pathname,search:e.search,hash:e.hash}:void 0}}function re(e,t,n=null,r,i){return{pathname:typeof e==`string`?e:e.pathname,search:``,hash:``,...typeof t==`string`?ae(t):t,state:n,key:t&&t.key||r||ne(),mask:i}}function ie({pathname:e=`/`,search:t=``,hash:n=``}){return t&&t!==`?`&&(e+=t.charAt(0)===`?`?t:`?`+t),n&&n!==`#`&&(e+=n.charAt(0)===`#`?n:`#`+n),e}function ae(e){let t={};if(e){let n=e.indexOf(`#`);n>=0&&(t.hash=e.substring(n),e=e.substring(0,n));let r=e.indexOf(`?`);r>=0&&(t.search=e.substring(r),e=e.substring(0,r)),e&&(t.pathname=e)}return t}function oe(e,t,n,r={}){let{window:i=document.defaultView,v5Compat:a=!1}=r,o=i.history,s=`POP`,c=null,l=u();l??(l=0,o.replaceState({...o.state,idx:l},``));function u(){return(o.state||{idx:null}).idx}function d(){s=`POP`;let e=u(),t=e==null?null:e-l;l=e,c&&c({action:s,location:h.location,delta:t})}function f(e,t){s=`PUSH`;let r=ee(e)?e:re(h.location,e,t);n&&n(r,e),l=u()+1;let d=w(r,l),f=h.createHref(r.mask||r);try{o.pushState(d,``,f)}catch(e){if(e instanceof DOMException&&e.name===`DataCloneError`)throw e;i.location.assign(f)}a&&c&&c({action:s,location:h.location,delta:1})}function p(e,t){s=`REPLACE`;let r=ee(e)?e:re(h.location,e,t);n&&n(r,e),l=u();let i=w(r,l),d=h.createHref(r.mask||r);o.replaceState(i,``,d),a&&c&&c({action:s,location:h.location,delta:0})}function m(e){return se(i,e)}let h={get action(){return s},get location(){return e(i,o)},listen(e){if(c)throw Error(`A history only accepts one active listener`);return i.addEventListener(x,d),c=e,()=>{i.removeEventListener(x,d),c=null}},createHref(e){return t(i,e)},createURL:m,encodeLocation(e){let t=m(e);return{pathname:t.pathname,search:t.search,hash:t.hash}},push:f,replace:p,go(e){return o.go(e)}};return h}function se(e,t,n=!1){let r=`http://localhost`;e&&(r=e.location.origin===`null`?e.location.href:e.location.origin),S(r,`No window.location.(origin|href) available to create URL`);let i=typeof t==`string`?t:ie(t);return i=i.replace(/ $/,`%20`),!n&&y.test(i)&&(i=r+i),new URL(i,r)}var ce=new URL(`http://localhost`);function le(e){if(e.createURL)return e.createURL(`/`);try{return new URL(e.createHref(`/`),ce)}catch{return ce}}function ue(e,t){return e.origin===t.origin&&(e.origin!==`null`||e.protocol===t.protocol&&e.host===t.host)}function de(e,t){if(e.startsWith(`//`))return!0;let n=t.protocol.toLowerCase();return e.toLowerCase().startsWith(n)?t.host===``||e.slice(n.length).startsWith(`//`):!1}function fe(e){let t=e.replace(/[\t\n\r]/g,``),n=0;for(;t.charCodeAt(n)<=32;)n++;if(t=t.slice(n),!v.test(t))return;let r;try{r=new URL(e,ce)}catch{return}if(!de(e,r))throw Error(`External navigation is not allowed`)}function pe(e,t,n,r){let i=null;try{i=e==null?null:new URL(e,n)}catch{}let a=new URL(t,n),o=i!=null&&!ue(i,n),s=!ue(a,n);if(r===`reject`){if(o||s)throw Error(`External navigation is not allowed`)}else if(s&&(i==null||!de(e,i)||!ue(i,a)))throw Error(`External navigation is not allowed`)}function me(e,t,n=`/`){return he(e,t,n,!1)}function he(e,t,n,r,i){let a=Me((typeof t==`string`?ae(t):t).pathname||`/`,n);if(a==null)return null;let o=i??ge(e),s=null,c=je(a);for(let e=0;s==null&&e<o.length;++e)s=De(o[e],c,r);return s}function ge(e){let t=_e(e);return ye(t),t}function _e(e,t=[],n=[],r=``,i=!1){let a=(e,a,o=i,s)=>{let c={relativePath:s===void 0?e.path||``:s,caseSensitive:e.caseSensitive===!0,childrenIndex:a,route:e};if(c.relativePath.startsWith(`/`)){if(!c.relativePath.startsWith(r)&&o)return;S(c.relativePath.startsWith(r),`Absolute route path "${c.relativePath}" nested under path "${r}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`),c.relativePath=c.relativePath.slice(r.length)}let l=Be([r,c.relativePath]),u=n.concat(c);e.children&&e.children.length>0&&(S(e.index!==!0,`Index routes must not have child routes. Please remove all child routes from route path "${l}".`),_e(e.children,t,u,l,o)),(e.path!=null||e.index)&&t.push({path:l,score:E(l,e.index),routesMeta:u.map((e,t)=>{let[n,r]=D(e.relativePath,e.caseSensitive,t===u.length-1);return{...e,matcher:n,compiledParams:r}})})};return e.forEach((e,t)=>{if(e.path===``||!e.path?.includes(`?`))a(e,t);else for(let n of ve(e.path))a(e,t,!0,n)}),t}function ve(e){let t=e.split(`/`);if(t.length===0)return[];let[n,...r]=t,i=n.endsWith(`?`),a=n.replace(/\?$/,``);if(r.length===0)return i?[a,``]:[a];let o=ve(r.join(`/`)),s=[];return s.push(...o.map(e=>e===``?a:[a,e].join(`/`))),i&&s.push(...o),s.map(t=>e.startsWith(`/`)&&t===``?`/`:t)}function ye(e){e.sort((e,t)=>e.score===t.score?Ee(e.routesMeta.map(e=>e.childrenIndex),t.routesMeta.map(e=>e.childrenIndex)):t.score-e.score)}var be=/^:[\w-]+$/,xe=3,Se=2,Ce=1,we=10,Te=-2,T=e=>e===`*`;function E(e,t){let n=e.split(`/`),r=n.length;return n.some(T)&&(r+=Te),t&&(r+=Se),n.filter(e=>!T(e)).reduce((e,t)=>e+(be.test(t)?xe:t===``?Ce:we),r)}function Ee(e,t){return e.length===t.length&&e.slice(0,-1).every((e,n)=>e===t[n])?e[e.length-1]-t[t.length-1]:0}function De(e,t,n=!1){let{routesMeta:r}=e,i={},a=`/`,o=[];for(let e=0;e<r.length;++e){let s=r[e],c=e===r.length-1,l=a===`/`?t:t.slice(a.length)||`/`,u={path:s.relativePath,caseSensitive:s.caseSensitive,end:c},d=s.matcher&&s.compiledParams?Ae(u,l,s.matcher,s.compiledParams):ke(u,l),f=s.route;if(!d&&c&&n&&!r[r.length-1].route.index&&(d=ke({path:s.relativePath,caseSensitive:s.caseSensitive,end:!1},l)),!d)return null;Object.assign(i,d.params),o.push({params:i,pathname:Be([a,d.pathname]),pathnameBase:He(Be([a,d.pathnameBase])),route:f}),d.pathnameBase!==`/`&&(a=Be([a,d.pathnameBase]))}return o}var Oe=12;function ke(e,t){typeof e==`string`&&(e={path:e,caseSensitive:!1,end:!0});let{path:n}=e,r=0;for(let e=n.indexOf(`?`);e!==-1;e=n.indexOf(`?`,e+1))if(++r>Oe)throw Error(`Path pattern ${JSON.stringify(n)} exceeds the limit of ${Oe} optional segments.`);let[i,a]=D(n,e.caseSensitive,e.end);return Ae(e,t,i,a)}function Ae(e,t,n,r){let i=t.match(n);if(!i)return null;let a=i[0],o=Ve(a,1),s=i.slice(1);return{params:r.reduce((e,{paramName:t,isOptional:n},r)=>{if(t===`*`){let e=s[r]||``;o=Ve(a.slice(0,a.length-e.length),1)}let i=s[r];return e[t]=n&&!i?void 0:(i||``).replace(/%2F/g,`/`),e},{}),pathname:a,pathnameBase:o,pattern:e}}function D(e,t=!1,n=!0){C(e===`*`||!e.endsWith(`*`)||e.endsWith(`/*`),`Route path "${e}" will be treated as if it were "${e.replace(/\*$/,`/*`)}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${e.replace(/\*$/,`/*`)}".`);let r=[],i=`^`+e.replace(/\/*\*?$/,``).replace(/^\/*/,`/`).replace(/[\\.*+^${}|()[\]]/g,`\\$&`).replace(/\/:([\w-]+)(\?)?/g,(e,t,n,i,a)=>{if(r.push({paramName:t,isOptional:n!=null}),n){let t=a.charAt(i+e.length);return t&&t!==`/`?`/([^\\/]*)`:`(?:/([^\\/]*))?`}return`/([^\\/]+)`}).replace(/\/([\w-]+)\?(\/|$)/g,`(/$1)?$2`);return e.endsWith(`*`)?(r.push({paramName:`*`}),i+=e===`*`||e===`/*`?`(.*)$`:`(?:\\/(.+)|\\/*)$`):n?i+=`\\/*$`:e!==``&&e!==`/`&&(i+=`(?:(?=\\/|$))`),[new RegExp(i,t?void 0:`i`),r]}function je(e){try{return e.split(`/`).map(e=>decodeURIComponent(e).replace(/\//g,`%2F`)).join(`/`)}catch(t){return C(!1,`The URL path "${e}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${t}).`),e}}function Me(e,t){if(t===`/`)return e;if(!e.toLowerCase().startsWith(t.toLowerCase()))return null;let n=t.endsWith(`/`)?t.length-1:t.length,r=e.charAt(n);return r&&r!==`/`?null:e.slice(n)||`/`}function Ne(e,t=`/`){let{pathname:n,search:r=``,hash:i=``}=typeof e==`string`?ae(e):e,a;return n?(n=ze(n),a=n.startsWith(`/`)||n.startsWith(`\\`)?Pe(n.substring(1),`/`):Pe(n,t)):a=t,{pathname:a,search:Ue(r),hash:We(i)}}function Pe(e,t){let n=Ve(t).split(`/`);return e.split(`/`).forEach(e=>{e===`..`?n.length>1&&n.pop():e!==`.`&&n.push(e)}),n.length>1?n.join(`/`):`/`}function Fe(e,t,n,r){return`Cannot include a '${e}' character in a manually specified \`to.${t}\` field [${JSON.stringify(r)}].  Please separate it out to the \`to.${n}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`}function Ie(e){return e.filter((e,t)=>t===0||e.route.path&&e.route.path.length>0)}function Le(e){let t=Ie(e);return t.map((e,n)=>n===t.length-1?e.pathname:e.pathnameBase)}function Re(e,t,n,r=!1){let i;typeof e==`string`?i=ae(e):(i={...e},S(!i.pathname||!i.pathname.includes(`?`),Fe(`?`,`pathname`,`search`,i)),S(!i.pathname||!i.pathname.includes(`#`),Fe(`#`,`pathname`,`hash`,i)),S(!i.search||!i.search.includes(`#`),Fe(`#`,`search`,`hash`,i)));let a=e===``||i.pathname===``,o=a?`/`:i.pathname,s;if(o==null)s=n;else{let e=t.length-1;if(!r&&o.startsWith(`..`)){let t=o.split(`/`);for(;t[0]===`..`;)t.shift(),--e;i.pathname=t.join(`/`)}s=e>=0?t[e]:`/`}let c=Ne(i,s),l=o&&o!==`/`&&o.endsWith(`/`),u=(a||o===`.`)&&n.endsWith(`/`);return!c.pathname.endsWith(`/`)&&(l||u)&&(c.pathname+=`/`),c}var ze=e=>e.replace(/[\\/]{2,}/g,`/`),Be=e=>ze(e.join(`/`));function Ve(e,t=0){let n=e.length;for(;n>t&&e.charCodeAt(n-1)===47;)n--;return n===e.length?e:e.slice(0,n)}var He=e=>Ve(e).replace(/^\/*/,`/`),Ue=e=>!e||e===`?`?``:e.startsWith(`?`)?e:`?`+e,We=e=>!e||e===`#`?``:e.startsWith(`#`)?e:`#`+e,Ge=class{constructor(e,t,n,r=!1){this.status=e,this.statusText=t||``,this.internal=r,n instanceof Error?(this.data=n.toString(),this.error=n):this.data=n}};function Ke(e){return e!=null&&typeof e.status==`number`&&typeof e.statusText==`string`&&typeof e.internal==`boolean`&&`data`in e}function qe(e){return Be(e.map(e=>e.route.path).filter(Boolean))||`/`}var Je=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;function Ye(e,t){let n=e;if(typeof n!=`string`||!v.test(n))return{absoluteURL:void 0,isExternal:!1,to:n};let r=n,i=!1;if(Je)try{let e=new URL(window.location.href),r=y.test(n)?new URL(b(n,e.protocol)):new URL(n),a=Me(r.pathname,t);r.origin===e.origin&&a!=null?n=a+r.search+r.hash:i=!0}catch{C(!1,`<Link to="${n}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`)}return{absoluteURL:r,isExternal:i,to:n}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);var Xe=[`POST`,`PUT`,`PATCH`,`DELETE`];new Set(Xe);var Ze=[`GET`,...Xe];new Set(Ze);var Qe=[`about:`,`blob:`,`chrome:`,`chrome-untrusted:`,`content:`,`data:`,`devtools:`,`file:`,`filesystem:`,`javascript:`];function $e(e){try{return Qe.includes(new URL(e).protocol)}catch{return!1}}var et=_.createContext(null);et.displayName=`DataRouter`;var tt=_.createContext(null);tt.displayName=`DataRouterState`;var nt=_.createContext(!1);function rt(){return _.useContext(nt)}var it=_.createContext({isTransitioning:!1});it.displayName=`ViewTransition`;var at=_.createContext(new Map);at.displayName=`Fetchers`;var ot=_.createContext(null);ot.displayName=`Await`;var O=_.createContext(null);O.displayName=`Navigation`;var st=_.createContext(null);st.displayName=`Location`;var k=_.createContext({outlet:null,matches:[],isDataRoute:!1});k.displayName=`Route`;var ct=_.createContext(null);ct.displayName=`RouteError`;var lt=`REACT_ROUTER_ERROR`,ut=`REDIRECT`,dt=`ROUTE_ERROR_RESPONSE`;function ft(e){if(e.startsWith(`${lt}:${ut}:{`))try{let t=JSON.parse(e.slice(28));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`&&typeof t.location==`string`&&typeof t.reloadDocument==`boolean`&&typeof t.replace==`boolean`)return t}catch{}}function pt(e){if(e.startsWith(`${lt}:${dt}:{`))try{let t=JSON.parse(e.slice(40));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`)return new Ge(t.status,t.statusText,t.data)}catch{}}function mt(e,{relative:t}={}){S(ht(),`useHref() may be used only in the context of a <Router> component.`);let{basename:n,navigator:r}=_.useContext(O),{hash:i,pathname:a,search:o}=wt(e,{relative:t}),s=a;return n!==`/`&&(s=a===`/`?n:Be([n,a])),r.createHref({pathname:s,search:o,hash:i})}function ht(){return _.useContext(st)!=null}function gt(){return S(ht(),`useLocation() may be used only in the context of a <Router> component.`),_.useContext(st).location}var _t=`You should call navigate() in a React.useEffect(), not when your component is first rendered.`;function vt(e){_.useContext(O).static||_.useLayoutEffect(e)}function yt(){let{isDataRoute:e}=_.useContext(k);return e?Vt():bt()}function bt(){S(ht(),`useNavigate() may be used only in the context of a <Router> component.`);let e=_.useContext(et),{basename:t,navigator:n}=_.useContext(O),{matches:r}=_.useContext(k),{pathname:i}=gt(),a=JSON.stringify(Le(r)),o=_.useRef(!1);return vt(()=>{o.current=!0}),_.useCallback((r,s={})=>{if(C(o.current,_t),!o.current)return;if(typeof r==`number`){n.go(r);return}let c=Re(r,JSON.parse(a),i,s.relative===`path`);e==null&&t!==`/`&&(c.pathname=c.pathname===`/`?t:Be([t,c.pathname])),pe(typeof r==`string`?r:ie(r),n.createHref(c),le(n),`reject`),(s.replace?n.replace:n.push)(c,s.state,s)},[t,n,a,i,e])}var xt=_.createContext(null);function St(e){let t=_.useContext(k).outlet;return _.useMemo(()=>t&&_.createElement(xt.Provider,{value:e},t),[t,e])}function Ct(){let{matches:e}=_.useContext(k);return e[e.length-1]?.params??{}}function wt(e,{relative:t}={}){let{matches:n}=_.useContext(k),{pathname:r}=gt(),i=JSON.stringify(Le(n));return _.useMemo(()=>Re(e,JSON.parse(i),r,t===`path`),[e,i,r,t])}function Tt(e,t){return Et(e,t)}function Et(e,t,n){S(ht(),`useRoutes() may be used only in the context of a <Router> component.`);let{navigator:r}=_.useContext(O),{matches:i}=_.useContext(k),a=i[i.length-1],o=a?a.params:{},s=a?a.pathname:`/`,c=a?a.pathnameBase:`/`,l=a&&a.route;{let e=l&&l.path||``;Ut(s,!l||e.endsWith(`*`)||e.endsWith(`*?`),`You rendered descendant <Routes> (or called \`useRoutes()\`) at "${s}" (under <Route path="${e}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${e}"> to <Route path="${e===`/`?`*`:`${e}/*`}">.`)}let u=gt(),d;if(t){let e=typeof t==`string`?ae(t):t;S(c===`/`||e.pathname?.startsWith(c),`When overriding the location using \`<Routes location>\` or \`useRoutes(routes, location)\`, the location pathname must begin with the portion of the URL pathname that was matched by all parent routes. The current pathname base is "${c}" but pathname "${e.pathname}" was given in the \`location\` prop.`),d=e}else d=u;let f=d.pathname||`/`,p=f;if(c!==`/`){let e=c.replace(/^\//,``).split(`/`);p=`/`+f.replace(/^\//,``).split(`/`).slice(e.length).join(`/`)}let m=n&&n.state.matches.length?n.state.matches.map(e=>Object.assign(e,{route:n.manifest[e.route.id]||e.route})):me(e,{pathname:p});C(l||m!=null,`No routes matched location "${d.pathname}${d.search}${d.hash}" `),C(m==null||m[m.length-1].route.element!==void 0||m[m.length-1].route.Component!==void 0||m[m.length-1].route.lazy!==void 0,`Matched leaf route at location "${d.pathname}${d.search}${d.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`);let h=Nt(m&&m.map(e=>Object.assign({},e,{params:Object.assign({},o,e.params),pathname:Be([c,r.encodeLocation?r.encodeLocation(e.pathname.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathname]),pathnameBase:e.pathnameBase===`/`?c:Be([c,r.encodeLocation?r.encodeLocation(e.pathnameBase.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathnameBase])})),i,n);return t&&h?_.createElement(st.Provider,{value:{location:{pathname:`/`,search:``,hash:``,state:null,key:`default`,mask:void 0,...d},navigationType:`POP`}},h):h}function Dt(){let e=Bt(),t=Ke(e)?`${e.status} ${e.statusText}`:e instanceof Error?e.message:JSON.stringify(e),n=e instanceof Error?e.stack:null,r=`rgba(200,200,200, 0.5)`,i={padding:`0.5rem`,backgroundColor:r},a={padding:`2px 4px`,backgroundColor:r},o=null;return console.error(`Error handled by React Router default ErrorBoundary:`,e),o=_.createElement(_.Fragment,null,_.createElement(`p`,null,`💿 Hey developer 👋`),_.createElement(`p`,null,`You can provide a way better UX than this when your app throws errors by providing your own `,_.createElement(`code`,{style:a},`ErrorBoundary`),` or`,` `,_.createElement(`code`,{style:a},`errorElement`),` prop on your route.`)),_.createElement(_.Fragment,null,_.createElement(`h2`,null,`Unexpected Application Error!`),_.createElement(`h3`,{style:{fontStyle:`italic`}},t),n?_.createElement(`pre`,{style:i},n):null,o)}var Ot=_.createElement(Dt,null),kt=class extends _.Component{constructor(e){super(e),this.state={location:e.location,revalidation:e.revalidation,error:e.error}}static getDerivedStateFromError(e){return{error:e}}static getDerivedStateFromProps(e,t){return t.location!==e.location||t.revalidation!==`idle`&&e.revalidation===`idle`?{error:e.error,location:e.location,revalidation:e.revalidation}:{error:e.error===void 0?t.error:e.error,location:t.location,revalidation:e.revalidation||t.revalidation}}componentDidCatch(e,t){this.props.onError?this.props.onError(e,t):console.error(`React Router caught the following error during render`,e)}render(){let e=this.state.error;if(this.context&&typeof e==`object`&&e&&`digest`in e&&typeof e.digest==`string`){let t=pt(e.digest);t&&(e=t)}let t=e===void 0?this.props.children:_.createElement(k.Provider,{value:this.props.routeContext},_.createElement(ct.Provider,{value:e,children:this.props.component}));return this.context?_.createElement(jt,{error:e},t):t}};kt.contextType=nt;var At=new WeakMap;function jt({children:e,error:t}){let{basename:n,navigator:r}=_.useContext(O);if(typeof t==`object`&&t&&`digest`in t&&typeof t.digest==`string`){let e=ft(t.digest);if(e){let i=At.get(t);if(i)throw i;let a=Ye(e.location,n),o=a.absoluteURL||a.to;if(pe(e.location,o,le(r),`allow-explicit`),$e(o))throw Error(`Invalid redirect location`);if(Je&&!At.get(t)){if(a.isExternal||e.reloadDocument)window.location.href=o;else{let n=Promise.resolve().then(()=>window.__reactRouterDataRouter.navigate(a.to,{replace:e.replace}));throw At.set(t,n),n}}return _.createElement(`meta`,{httpEquiv:`refresh`,content:`0;url=${o}`})}}return e}function Mt({routeContext:e,match:t,children:n}){let r=_.useContext(et);return r&&r.static&&r.staticContext&&(t.route.errorElement||t.route.ErrorBoundary)&&(r.staticContext._deepestRenderedBoundaryId=t.route.id),_.createElement(k.Provider,{value:e},n)}function Nt(e,t=[],n){let r=n?.state;if(e==null){if(!r)return null;if(r.errors)e=r.matches;else if(t.length===0&&!r.initialized&&r.matches.length>0)e=r.matches;else return null}let i=e,a=r?.errors;if(a!=null){let e=i.findIndex(e=>e.route.id&&a?.[e.route.id]!==void 0);S(e>=0,`Could not find a matching route for errors on route IDs: ${Object.keys(a).join(`,`)}`),i=i.slice(0,Math.min(i.length,e+1))}let o=!1,s=-1;if(n&&r){o=r.renderFallback;for(let e=0;e<i.length;e++){let t=i[e];if((t.route.HydrateFallback||t.route.hydrateFallbackElement)&&(s=e),t.route.id){let{loaderData:e,errors:a}=r,c=t.route.loader&&!e.hasOwnProperty(t.route.id)&&(!a||a[t.route.id]===void 0);if(t.route.lazy||c){n.isStatic&&(o=!0),i=s>=0?i.slice(0,s+1):[i[0]];break}}}}let c=n?.onError,l=r&&c?(e,t)=>{c(e,{location:r.location,params:r.matches?.[0]?.params??{},pattern:qe(r.matches),errorInfo:t})}:void 0;return i.reduceRight((e,n,c)=>{let u,d=!1,f=null,p=null;r&&(u=a&&n.route.id?a[n.route.id]:void 0,f=n.route.errorElement||Ot,o&&(s<0&&c===0?(Ut(`route-fallback`,!1,"No `HydrateFallback` element provided to render during initial hydration"),d=!0,p=null):s===c&&(d=!0,p=n.route.hydrateFallbackElement||null)));let m=t.concat(i.slice(0,c+1)),h=()=>{let t;return t=u?f:d?p:n.route.Component?_.createElement(n.route.Component,null):n.route.element?n.route.element:e,_.createElement(Mt,{match:n,routeContext:{outlet:e,matches:m,isDataRoute:r!=null},children:t})};return r&&(n.route.ErrorBoundary||n.route.errorElement||c===0)?_.createElement(kt,{location:r.location,revalidation:r.revalidation,component:f,error:u,children:h(),routeContext:{outlet:null,matches:m,isDataRoute:!0},onError:l}):h()},null)}function Pt(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function Ft(e){let t=_.useContext(et);return S(t,Pt(e)),t}function It(e){let t=_.useContext(tt);return S(t,Pt(e)),t}function Lt(e){let t=_.useContext(k);return S(t,Pt(e)),t}function Rt(e){let t=Lt(e),n=t.matches[t.matches.length-1];return S(n.route.id,`${e} can only be used on routes that contain a unique "id"`),n.route.id}function zt(){return Rt(`useRouteId`)}function Bt(){let e=_.useContext(ct),t=It(`useRouteError`),n=Rt(`useRouteError`);return e===void 0?t.errors?.[n]:e}function Vt(){let{router:e}=Ft(`useNavigate`),t=Rt(`useNavigate`),n=_.useRef(!1);return vt(()=>{n.current=!0}),_.useCallback(async(r,i={})=>{C(n.current,_t),n.current&&(typeof r==`number`?await e.navigate(r):await e.navigate(r,{fromRouteId:t,...i}))},[e,t])}var Ht={};function Ut(e,t,n){!t&&!Ht[e]&&(Ht[e]=!0,C(!1,n))}_.memo(Wt);function Wt({routes:e,manifest:t,future:n,state:r,isStatic:i,onError:a}){return Et(e,void 0,{manifest:t,state:r,isStatic:i,onError:a,future:n})}function A({to:e,replace:t,state:n,relative:r}){S(ht(),`<Navigate> may be used only in the context of a <Router> component.`);let{static:i,navigator:a}=_.useContext(O);C(!i,`<Navigate> must not be used on the initial render in a <StaticRouter>. This is a no-op, but you should modify your code so the <Navigate> is only ever rendered in response to some user interaction or state change.`);let{matches:o}=_.useContext(k),{pathname:s}=gt(),c=yt(),l=Re(e,Le(o),s,r===`path`);pe(typeof e==`string`?e:ie(e),a.createHref(l),le(a),`reject`);let u=JSON.stringify(l);return _.useEffect(()=>{c(JSON.parse(u),{replace:t,state:n,relative:r})},[c,u,r,t,n]),null}function Gt(e){return St(e.context)}function Kt(e){S(!1,`A <Route> is only ever to be used as the child of <Routes> element, never rendered directly. Please wrap your <Route> in a <Routes>.`)}function qt({basename:e=`/`,children:t=null,location:n,navigationType:r=`POP`,navigator:i,static:a=!1,useTransitions:o}){S(!ht(),`You cannot render a <Router> inside another <Router>. You should never have more than one in your app.`);let s=e.replace(/^\/*/,`/`),c=_.useMemo(()=>({basename:s,navigator:i,static:a,useTransitions:o,future:{}}),[s,i,a,o]);typeof n==`string`&&(n=ae(n));let{pathname:l=`/`,search:u=``,hash:d=``,state:f=null,key:p=`default`,mask:m}=n,h=_.useMemo(()=>{let e=Me(l,s);return e==null?null:{location:{pathname:e,search:u,hash:d,state:f,key:p,mask:m},navigationType:r}},[s,l,u,d,f,p,r,m]);return C(h!=null,`<Router basename="${s}"> is not able to match the URL "${l}${u}${d}" because it does not start with the basename, so the <Router> won't render anything.`),h==null?null:_.createElement(O.Provider,{value:c},_.createElement(st.Provider,{children:t,value:h}))}function Jt({children:e,location:t}){return Tt(Yt(e),t)}_.Component;function Yt(e,t=[]){let n=[];return _.Children.forEach(e,(e,r)=>{if(!_.isValidElement(e))return;let i=[...t,r];if(e.type===_.Fragment){n.push.apply(n,Yt(e.props.children,i));return}S(e.type===Kt,`[${typeof e.type==`string`?e.type:e.type.name}] is not a <Route> component. All component children of <Routes> must be a <Route> or <React.Fragment>`),S(!e.props.index||!e.props.children,`An index route cannot have child routes.`);let a={id:e.props.id||i.join(`-`),caseSensitive:e.props.caseSensitive,element:e.props.element,Component:e.props.Component,index:e.props.index,path:e.props.path,middleware:e.props.middleware,loader:e.props.loader,action:e.props.action,hydrateFallbackElement:e.props.hydrateFallbackElement,HydrateFallback:e.props.HydrateFallback,errorElement:e.props.errorElement,ErrorBoundary:e.props.ErrorBoundary,hasErrorBoundary:e.props.hasErrorBoundary===!0||e.props.ErrorBoundary!=null||e.props.errorElement!=null,shouldRevalidate:e.props.shouldRevalidate,handle:e.props.handle,lazy:e.props.lazy};e.props.children&&(a.children=Yt(e.props.children,i)),n.push(a)}),n}var Xt=`get`,Zt=`application/x-www-form-urlencoded`;function Qt(e){return typeof HTMLElement<`u`&&e instanceof HTMLElement}function $t(e){return Qt(e)&&e.tagName.toLowerCase()===`button`}function j(e){return Qt(e)&&e.tagName.toLowerCase()===`form`}function en(e){return Qt(e)&&e.tagName.toLowerCase()===`input`}function tn(e){return!!(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)}function nn(e,t){return e.button===0&&(!t||t===`_self`)&&!tn(e)}function rn(e=``){return new URLSearchParams(typeof e==`string`||Array.isArray(e)||e instanceof URLSearchParams?e:Object.keys(e).reduce((t,n)=>{let r=e[n];return t.concat(Array.isArray(r)?r.map(e=>[n,e]):[[n,r]])},[]))}function an(e,t){let n=rn(e);return t&&t.forEach((e,r)=>{n.has(r)||t.getAll(r).forEach(e=>{n.append(r,e)})}),n}var on=null;function sn(){if(on===null)try{new FormData(document.createElement(`form`),0),on=!1}catch{on=!0}return on}var cn=new Set([`application/x-www-form-urlencoded`,`multipart/form-data`,`text/plain`]);function ln(e){return e!=null&&!cn.has(e)?(C(!1,`"${e}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${Zt}"`),null):e}function un(e,t){let n,r,i,a,o;if(j(e)){let o=e.getAttribute(`action`);r=o?Me(o,t):null,n=e.getAttribute(`method`)||Xt,i=ln(e.getAttribute(`enctype`))||Zt,a=new FormData(e)}else if($t(e)||en(e)&&(e.type===`submit`||e.type===`image`)){let o=e.form;if(o==null)throw Error(`Cannot submit a <button> or <input type="submit"> without a <form>`);let s=e.getAttribute(`formaction`)||o.getAttribute(`action`);if(r=s?Me(s,t):null,n=e.getAttribute(`formmethod`)||o.getAttribute(`method`)||Xt,i=ln(e.getAttribute(`formenctype`))||ln(o.getAttribute(`enctype`))||Zt,a=new FormData(o,e),!sn()){let{name:t,type:n,value:r}=e;if(n===`image`){let e=t?`${t}.`:``;a.append(`${e}x`,`0`),a.append(`${e}y`,`0`)}else t&&a.append(t,r)}}else if(Qt(e))throw Error(`Cannot submit element that is not <form>, <button>, or <input type="submit|image">`);else n=Xt,r=null,i=Zt,o=e;return a&&i===`text/plain`&&(o=a,a=void 0),{action:r,method:n.toLowerCase(),encType:i,formData:a,body:o}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);function dn(e,t){if(e===!1||e==null)throw Error(t)}function fn(e,t,n,r){let i=typeof e==`string`?new URL(e,typeof window>`u`?`server://singlefetch/`:window.location.origin):e;return i.pathname=n?i.pathname.endsWith(`/`)?`${i.pathname}_.${r}`:`${i.pathname}.${r}`:i.pathname===`/`?`_root.${r}`:t&&Me(i.pathname,t)===`/`?`${Ve(t)}/_root.${r}`:`${Ve(i.pathname)}.${r}`,i}async function pn(e,t){if(e.id in t)return t[e.id];try{let n=await import(e.module);return t[e.id]=n,n}catch(t){return console.error(`Error loading route module \`${e.module}\`, reloading page...`),console.error(t),window.__reactRouterContext&&window.__reactRouterContext.isSpaMode,window.location.reload(),new Promise(()=>{})}}function mn(e){return e!=null&&typeof e.page==`string`}function hn(e){return e==null?!1:e.href==null?e.rel===`preload`&&typeof e.imageSrcSet==`string`&&typeof e.imageSizes==`string`:typeof e.rel==`string`&&typeof e.href==`string`}async function gn(e,t,n){return xn((await Promise.all(e.map(async e=>{let r=t.routes[e.route.id];if(r){let e=await pn(r,n);return e.links?e.links():[]}return[]}))).flat(1).filter(hn).filter(e=>e.rel===`stylesheet`||e.rel===`preload`).map(e=>e.rel===`stylesheet`?{...e,rel:`prefetch`,as:`style`}:{...e,rel:`prefetch`}))}function _n(e,t,n,r,i,a){let o=(e,t)=>!n[t]||e.route.id!==n[t].route.id,s=(e,t)=>n[t].pathname!==e.pathname||n[t].route.path?.endsWith(`*`)&&n[t].params[`*`]!==e.params[`*`];return a===`assets`?t.filter((e,t)=>o(e,t)||s(e,t)):a===`data`?t.filter((t,a)=>{let c=r.routes[t.route.id];if(!c||!c.hasLoader)return!1;if(o(t,a)||s(t,a))return!0;if(t.route.shouldRevalidate){let r=t.route.shouldRevalidate({currentUrl:new URL(i.pathname+i.search+i.hash,window.origin),currentParams:n[0]?.params||{},nextUrl:new URL(e,window.origin),nextParams:t.params,defaultShouldRevalidate:!0});if(typeof r==`boolean`)return r}return!0}):[]}function vn(e,t,{includeHydrateFallback:n}={}){return yn(e.map(e=>{let r=t.routes[e.route.id];if(!r)return[];let i=[r.module];return r.clientActionModule&&(i=i.concat(r.clientActionModule)),r.clientLoaderModule&&(i=i.concat(r.clientLoaderModule)),n&&r.hydrateFallbackModule&&(i=i.concat(r.hydrateFallbackModule)),r.imports&&(i=i.concat(r.imports)),i}).flat(1))}function yn(e){return[...new Set(e)]}function bn(e){let t={},n=Object.keys(e).sort();for(let r of n)t[r]=e[r];return t}function xn(e,t){let n=new Set,r=new Set(t);return e.reduce((e,i)=>{if(t&&!mn(i)&&i.as===`script`&&i.href&&r.has(i.href))return e;let a=JSON.stringify(bn(i));return n.has(a)||(n.add(a),e.push({key:a,link:i})),e},[])}function Sn(){let e=_.useContext(et);return dn(e,`You must render this element inside a <DataRouterContext.Provider> element`),e}function Cn(){let e=_.useContext(tt);return dn(e,`You must render this element inside a <DataRouterStateContext.Provider> element`),e}var wn=_.createContext(void 0);wn.displayName=`FrameworkContext`;function Tn(){let e=_.useContext(wn);return dn(e,`You must render this element inside a <HydratedRouter> element`),e}function En(e,t){let n=_.useContext(wn),[r,i]=_.useState(!1),[a,o]=_.useState(!1),{onFocus:s,onBlur:c,onMouseEnter:l,onMouseLeave:u,onTouchStart:d}=t,f=_.useRef(null);_.useEffect(()=>{if(e===`render`&&o(!0),e===`viewport`){let e=new IntersectionObserver(e=>{e.forEach(e=>{o(e.isIntersecting)})},{threshold:.5});return f.current&&e.observe(f.current),()=>{e.disconnect()}}},[e]),_.useEffect(()=>{if(r){let e=setTimeout(()=>{o(!0)},100);return()=>{clearTimeout(e)}}},[r]);let p=()=>{i(!0)},m=()=>{i(!1),o(!1)};return n?e===`intent`?[a,f,{onFocus:Dn(s,p),onBlur:Dn(c,m),onMouseEnter:Dn(l,p),onMouseLeave:Dn(u,m),onTouchStart:Dn(d,p)}]:[a,f,{}]:[!1,f,{}]}function Dn(e,t){return n=>{e&&e(n),n.defaultPrevented||t(n)}}function On({page:e,...t}){let n=rt(),{nonce:r}=Tn(),{router:i}=Sn(),a=_.useMemo(()=>me(i.routes,e,i.basename),[i.routes,e,i.basename]);return a?(t.nonce==null&&r&&(t={...t,nonce:r}),n?_.createElement(An,{page:e,matches:a,...t}):_.createElement(jn,{page:e,matches:a,...t})):null}function kn(e){let{manifest:t,routeModules:n}=Tn(),[r,i]=_.useState([]);return _.useEffect(()=>{let r=!1;return gn(e,t,n).then(e=>{r||i(e)}),()=>{r=!0}},[e,t,n]),r}function An({page:e,matches:t,...n}){let r=gt(),{future:i}=Tn(),{basename:a}=Sn(),o=_.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=fn(e,a,i.v8_trailingSlashAwareDataRequests,`rsc`),o=!1,s=[];for(let e of t)typeof e.route.shouldRevalidate==`function`?o=!0:s.push(e.route.id);return o&&s.length>0&&n.searchParams.set(`_routes`,s.join(`,`)),[n.pathname+n.search]},[a,i.v8_trailingSlashAwareDataRequests,e,r,t]);return _.createElement(_.Fragment,null,o.map(e=>_.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})))}function jn({page:e,matches:t,...n}){let r=gt(),{future:i,manifest:a,routeModules:o}=Tn(),{basename:s}=Sn(),{loaderData:c,matches:l}=Cn(),u=_.useMemo(()=>_n(e,t,l,a,r,`data`),[e,t,l,a,r]),d=_.useMemo(()=>_n(e,t,l,a,r,`assets`),[e,t,l,a,r]),f=_.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=new Set,l=!1;if(t.forEach(e=>{let t=a.routes[e.route.id];t&&t.hasLoader&&(!u.some(t=>t.route.id===e.route.id)&&e.route.id in c&&o[e.route.id]?.shouldRevalidate||t.hasClientLoader?l=!0:n.add(e.route.id))}),n.size===0)return[];let d=fn(e,s,i.v8_trailingSlashAwareDataRequests,`data`);return l&&n.size>0&&d.searchParams.set(`_routes`,t.filter(e=>n.has(e.route.id)).map(e=>e.route.id).join(`,`)),[d.pathname+d.search]},[s,i.v8_trailingSlashAwareDataRequests,c,r,a,u,t,e,o]),p=_.useMemo(()=>vn(d,a),[d,a]),m=kn(d);return _.createElement(_.Fragment,null,f.map(e=>_.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})),p.map(e=>_.createElement(`link`,{key:e,rel:`modulepreload`,href:e,...n})),m.map(({key:e,link:t})=>_.createElement(`link`,{key:e,nonce:n.nonce,...t,crossOrigin:t.crossOrigin??n.crossOrigin})))}function Mn(...e){return t=>{e.forEach(e=>{typeof e==`function`?e(t):e!=null&&(e.current=t)})}}_.Component;var Nn=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;try{Nn&&(window.__reactRouterVersion=`7.18.7`)}catch{}function Pn({basename:e,children:t,useTransitions:n,window:r}){let i=_.useRef();i.current??=te({window:r,v5Compat:!0});let a=i.current,[o,s]=_.useState({action:a.action,location:a.location}),c=_.useCallback(e=>{n===!1?s(e):_.startTransition(()=>s(e))},[n]);return _.useLayoutEffect(()=>a.listen(c),[a,c]),_.createElement(qt,{basename:e,children:t,location:o.location,navigationType:o.action,navigator:a,useTransitions:n})}var Fn=_.forwardRef(function({onClick:e,discover:t=`render`,prefetch:n=`none`,relative:r,reloadDocument:i,replace:a,mask:o,state:s,target:c,to:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m){let{basename:h,navigator:g,useTransitions:y}=_.useContext(O),b=typeof l==`string`&&v.test(l),x=Ye(l,h);l=x.to;let ee=mt(l,{relative:r}),te=gt(),S=null;if(o){let e=Re(o,[],te.mask?te.mask.pathname:`/`,!0);h!==`/`&&(e.pathname=e.pathname===`/`?h:Be([h,e.pathname])),S=g.createHref(e)}let[C,ne,w]=En(n,p),re=Bn(l,{replace:a,mask:o,state:s,target:c,preventScrollReset:u,relative:r,viewTransition:d,defaultShouldRevalidate:f,useTransitions:y});function ie(t){e&&e(t),t.defaultPrevented||re(t)}let ae=!(x.isExternal||i),oe=(ae?S:void 0)||x.absoluteURL||ee;fe(oe);let se=_.createElement(`a`,{...p,...w,href:oe,onClick:ae?ie:e,ref:Mn(m,ne),target:c,"data-discover":!b&&t===`render`?`true`:void 0});return C&&!b?_.createElement(_.Fragment,null,se,_.createElement(On,{page:ee})):se});Fn.displayName=`Link`;var In=_.forwardRef(function({"aria-current":e=`page`,caseSensitive:t=!1,className:n=``,end:r=!1,style:i,to:a,viewTransition:o,children:s,...c},l){let u=wt(a,{relative:c.relative}),d=gt(),f=_.useContext(tt),{navigator:p,basename:m}=_.useContext(O),h=f!=null&&Kn(u)&&o===!0,g=p.encodeLocation?p.encodeLocation(u).pathname:u.pathname,v=d.pathname,y=f&&f.navigation&&f.navigation.location?f.navigation.location.pathname:null;t||(v=v.toLowerCase(),y=y?y.toLowerCase():null,g=g.toLowerCase()),y&&m&&(y=Me(y,m)||y);let b=g!==`/`&&g.endsWith(`/`)?g.length-1:g.length,x=v===g||!r&&v.startsWith(g)&&v.charAt(b)===`/`,ee=y!=null&&(y===g||!r&&y.startsWith(g)&&y.charAt(g.length)===`/`),te={isActive:x,isPending:ee,isTransitioning:h},S=x?e:void 0,C;C=typeof n==`function`?n(te):[n,x?`active`:null,ee?`pending`:null,h?`transitioning`:null].filter(Boolean).join(` `);let ne=typeof i==`function`?i(te):i;return _.createElement(Fn,{...c,"aria-current":S,className:C,ref:l,style:ne,to:a,viewTransition:o},typeof s==`function`?s(te):s)});In.displayName=`NavLink`;var Ln=_.forwardRef(({discover:e=`render`,fetcherKey:t,navigate:n,reloadDocument:r,replace:i,state:a,method:o=Xt,action:s,onSubmit:c,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m)=>{let{useTransitions:h}=_.useContext(O),g=Wn(),y=Gn(s,{relative:l}),b=o.toLowerCase()===`get`?`get`:`post`,x=typeof s==`string`&&v.test(s);return _.createElement(`form`,{ref:m,method:b,action:y,onSubmit:r?c:e=>{if(c&&c(e),e.defaultPrevented)return;e.preventDefault();let r=e.nativeEvent.submitter,s=r?.getAttribute(`formmethod`)||o,p=()=>g(r||e.currentTarget,{fetcherKey:t,method:s,navigate:n,replace:i,state:a,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f});h&&n!==!1?_.startTransition(()=>p()):p()},...p,"data-discover":!x&&e===`render`?`true`:void 0})});Ln.displayName=`Form`;function Rn(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function zn(e){let t=_.useContext(et);return S(t,Rn(e)),t}function Bn(e,{target:t,replace:n,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c,useTransitions:l}={}){let u=yt(),d=gt(),f=wt(e,{relative:o});return _.useCallback(p=>{if(nn(p,t)){p.preventDefault();let t=n===void 0?ie(d)===ie(f):n,m=()=>u(e,{replace:t,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c});l?_.startTransition(()=>m()):m()}},[d,u,f,n,r,i,t,e,a,o,s,c,l])}function Vn(e){C(typeof URLSearchParams<`u`,"You cannot use the `useSearchParams` hook in a browser that does not support the URLSearchParams API. If you need to support Internet Explorer 11, we recommend you load a polyfill such as https://github.com/ungap/url-search-params.");let t=_.useRef(rn(e)),n=_.useRef(!1),r=gt(),i=_.useMemo(()=>an(r.search,n.current?null:t.current),[r.search]),a=yt();return[i,_.useCallback((e,t)=>{let r=rn(typeof e==`function`?e(new URLSearchParams(i)):e);n.current=!0,a(`?`+r,t)},[a,i])]}var Hn=0,Un=()=>`__${String(++Hn)}__`;function Wn(){let{router:e}=zn(`useSubmit`),{basename:t}=_.useContext(O),n=zt(),r=e.fetch,i=e.navigate;return _.useCallback(async(e,a={})=>{let{action:o,method:s,encType:c,formData:l,body:u}=un(e,t);if(a.navigate===!1){let e=a.fetcherKey||Un();await r(e,n,a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,flushSync:a.flushSync})}else await i(a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,replace:a.replace,state:a.state,fromRouteId:n,flushSync:a.flushSync,viewTransition:a.viewTransition})},[r,i,t,n])}function Gn(e,{relative:t}={}){let{basename:n}=_.useContext(O),r=_.useContext(k);S(r,`useFormAction must be used inside a RouteContext`);let[i]=r.matches.slice(-1),a={...wt(e||`.`,{relative:t})},o=gt();if(e==null){a.search=o.search;let e=new URLSearchParams(a.search),t=e.getAll(`index`);if(t.some(e=>e===``)){e.delete(`index`),t.filter(e=>e).forEach(t=>e.append(`index`,t));let n=e.toString();a.search=n?`?${n}`:``}}(!e||e===`.`)&&i.route.index&&(a.search=a.search?a.search.replace(/^\?/,`?index&`):`?index`),n!==`/`&&(a.pathname=a.pathname===`/`?n:Be([n,a.pathname]));let s=ie(a);return fe(s),s}function Kn(e,{relative:t}={}){let n=_.useContext(it);S(n!=null,"`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?");let{basename:r}=zn(`useViewTransitionState`),i=wt(e,{relative:t});if(!n.isTransitioning)return!1;let a=Me(n.currentLocation.pathname,r)||n.currentLocation.pathname,o=Me(n.nextLocation.pathname,r)||n.nextLocation.pathname;return ke(i.pathname,o)!=null||ke(i.pathname,a)!=null}var qn=g(),Jn=`modulepreload`,Yn=function(e){return`/`+e},Xn={},Zn={},Qn=function(e){return e.pathname.endsWith(`.css`)},$n=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},er=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Yn(t,n);let r=s(t),i=Qn(r);return $n(Xn,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Zn[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Jn,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Zn[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Zn[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},tr=`The server could not be reached. Check the connection, then try again.`;async function nr(e,t){let n=rr(),r;try{r=await fetch(`/api${e}`,n?{...t,headers:{...t?.headers,"X-Tenant":n}}:t)}catch(e){throw e.name===`AbortError`?e:Error(tr)}let i=await r.json().catch(()=>null);if(r.status===401&&e!==`/login`&&window.dispatchEvent(new Event(`propintel:signed-out`)),!r.ok||i===null)throw Error(i?.error||`The server could not be reached. Check the connection, then try again.`);return i}var rr=()=>{try{return localStorage.getItem(`propintel.tenant`)||``}catch{return``}},ir=e=>{try{e?localStorage.setItem(`propintel.tenant`,e):localStorage.removeItem(`propintel.tenant`)}catch{}},ar=async(e,t)=>{let n=await nr(e,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)});return window.dispatchEvent(new Event(`propintel:saved`)),n},or=e=>nr(e),sr=(e,t)=>nr(e,{method:`POST`,headers:{"X-PropIntel":`upload`},body:t});function cr(e,t=0){let[n,r]=(0,_.useState)({path:e});return(0,_.useEffect)(()=>{if(!e)return;let t=new AbortController;return nr(e,{signal:t.signal}).then(t=>r({path:e,data:t})).catch(t=>t.name!==`AbortError`&&r({path:e,error:t.message})),()=>t.abort()},[e,t]),n.path===e?n:{}}var lr=`
Transaction data room|பரிவர்த்தனை ஆவண அறை
Demonstration only: there is no sign-in or file storage yet, so these permissions do not protect real documents.|செயல்விளக்கம் மட்டுமே: உள்நுழைவும் கோப்புச் சேமிப்பும் இன்னும் இல்லாததால், இந்த அனுமதிகள் உண்மையான ஆவணங்களைப் பாதுகாக்காது.
Data room|ஆவண அறை
Create data room|ஆவண அறை உருவாக்கு
Name of the new data room|புதிய ஆவண அறையின் பெயர்
Purpose|நோக்கம்
Open data room|திறந்துள்ளது
Participants|பங்கேற்பாளர்கள்
Participant name|பங்கேற்பாளர் பெயர்
Participant view|பங்கேற்பாளர் பார்வை
Add participant|பங்கேற்பாளரைச் சேர்
Access until|அனுமதி முடியும் நாள்
No expiry|காலாவதி இல்லை
Access expired|அனுமதி காலாவதியானது
View as|அவர் பார்வையில் காண்
Remove|நீக்கு
Remove this participant?|இந்தப் பங்கேற்பாளரை நீக்கவா?
No invitation is sent. Email is not connected.|அழைப்பு எதுவும் அனுப்பப்படாது. மின்னஞ்சல் இணைக்கப்படவில்லை.
Documents and permissions|ஆவணங்களும் அனுமதிகளும்
List document|ஆவணத்தைப் பட்டியலிடு
No document listed yet. Nothing is shared until you give permission.|ஆவணம் எதுவும் இன்னும் பட்டியலில் இல்லை. அனுமதி அளிக்கும் வரை எதுவும் பகிரப்படாது.
No access|அனுமதி இல்லை
Preview only|பார்வை மட்டும்
Preview and download|பார்வையும் பதிவிறக்கமும்
Preview|முன்பார்வை
Only the documents shared with this participant appear here.|இந்தப் பங்கேற்பாளருடன் பகிர்ந்த ஆவணங்கள் மட்டுமே இங்கு தோன்றும்.
Nothing is shared with this participant.|இந்தப் பங்கேற்பாளருடன் எதுவும் பகிரப்படவில்லை.
No file is stored yet, so there is nothing to show or download. This is where the watermarked document will appear.|கோப்பு இன்னும் சேமிக்கப்படாததால் காட்டவோ பதிவிறக்கவோ எதுவும் இல்லை. நீர்க்குறியிட்ட ஆவணம் இங்கு தோன்றும்.
Document request checklist|கோரிய ஆவணப் பட்டியல்
Document needed|தேவைப்படும் ஆவணம்
Request document|ஆவணம் கோரு
Answer with|பதிலாக இணை
Received|பெறப்பட்டது
Comments|கருத்துகள்
Comment|கருத்து
Add comment|கருத்தைச் சேர்
About|எது குறித்து
Whole transaction|முழுப் பரிவர்த்தனை
Access history|அணுகல் வரலாறு
Close transaction|பரிவர்த்தனையை முடி
Close the transaction? Participants lose access and nothing more can be changed.|பரிவர்த்தனையை முடிக்கவா? பங்கேற்பாளர்களின் அனுமதி நீங்கும்; பிறகு எதையும் மாற்ற முடியாது.
Data room created|ஆவண அறை உருவாக்கப்பட்டது
Participant added|பங்கேற்பாளர் சேர்க்கப்பட்டார்
Participant removed|பங்கேற்பாளர் நீக்கப்பட்டார்
Document listed|ஆவணம் பட்டியலிடப்பட்டது
Permission changed|அனுமதி மாற்றப்பட்டது
Document requested|ஆவணம் கோரப்பட்டது
Request answered|கோரிக்கைக்குப் பதிலளிக்கப்பட்டது
Comment added|கருத்து சேர்க்கப்பட்டது
Document previewed|ஆவணம் பார்க்கப்பட்டது
Transaction closed|பரிவர்த்தனை முடிந்தது
Property owner|சொத்து உரிமையாளர்
Buyer|வாங்குபவர்
Seller|விற்பவர்
Authorized representative|அங்கீகரிக்கப்பட்ட பிரதிநிதி
Purchase|கொள்முதல்
Lease|குத்தகை
Development|மேம்பாடு
Land acquisition|நிலம் கையகப்படுத்தல்
Name the data room|ஆவண அறைக்குப் பெயரிடவும்
Choose the purpose|நோக்கத்தைத் தேர்ந்தெடுக்கவும்
Data room not found|ஆவண அறை காணப்படவில்லை
Participant not found|பங்கேற்பாளர் காணப்படவில்லை
The data room is closed|ஆவண அறை மூடப்பட்டுள்ளது
This participant's access has expired|இந்தப் பங்கேற்பாளரின் அனுமதி காலாவதியானது
Enter the participant's name|பங்கேற்பாளர் பெயரைத் தரவும்
Choose a role|பங்கைத் தேர்ந்தெடுக்கவும்
Enter a valid expiry date|சரியான காலாவதி நாளைத் தரவும்
Name the document|ஆவணத்தைக் குறிப்பிடவும்
Choose a participant and a document|பங்கேற்பாளரையும் ஆவணத்தையும் தேர்ந்தெடுக்கவும்
Choose the permission|அனுமதியைத் தேர்ந்தெடுக்கவும்
Say which document is needed|எந்த ஆவணம் தேவை எனக் குறிப்பிடவும்
Choose the document that answers the request|கோரிக்கைக்குரிய ஆவணத்தைத் தேர்ந்தெடுக்கவும்
Write a comment|கருத்தை எழுதவும்
This document is not shared with this participant|இந்த ஆவணம் இவருடன் பகிரப்படவில்லை
Property Passport|சொத்துக் கடவுச்சீட்டு
Digital Property Passport|மின்னணுச் சொத்துக் கடவுச்சீட்டு
Open Property Passport|சொத்துக் கடவுச்சீட்டைத் திற
Recorded status|பதிவு செய்யப்பட்ட நிலை
Information completeness|தகவல் முழுமை
Open title observations|திறந்த உரிமை ஆவணக் குறிப்புகள்
Latest activity|அண்மைச் செயல்பாடு
Upcoming actions|அடுத்த நடவடிக்கைகள்
SAMPLE PROPERTY|மாதிரிச் சொத்து
This is a consolidated record kept by LandIntel. It is not a government ownership record, a legal opinion or a certificate.|இது LandIntel பராமரிக்கும் தொகுப்புப் பதிவு. இது அரசின் உரிமைப் பதிவோ, சட்டக் கருத்தோ, சான்றிதழோ அல்ல.
Prepared on|தயாரித்த நாள்
sections have recorded information. This does not measure legal soundness.|பிரிவுகளில் பதிவுத் தகவல் உள்ளது. இது சட்ட ரீதியான வலிமையை அளவிடாது.
Title observations|உரிமை ஆவணக் குறிப்புகள்
Deed drafts prepared|தயாரித்த பத்திர வரைவுகள்
Drafts are not executed or registered documents.|வரைவுகள் நிறைவேற்றப்பட்ட அல்லது பதிவு செய்த ஆவணங்கள் அல்ல.
Verification history|சரிபார்ப்பு வரலாறு
Recorded title chain|பதிவு செய்த உரிமைத் தொடர்
＋ Add ownership transfer|＋ உரிமை மாற்றத்தைச் சேர்
Add ownership transfer|உரிமை மாற்றத்தைச் சேர்
Record transfer|மாற்றத்தைப் பதிவு செய்
Oldest first. There is no sign-in yet, so names are not verified.|பழையது முதலில். உள்நுழைவு இன்னும் இல்லாததால் பெயர்கள் சரிபார்க்கப்படுவதில்லை.
Entries are lost when the page is reloaded.|பக்கத்தை மீண்டும் ஏற்றினால் பதிவுகள் அழியும்.
No ownership transfer has been recorded.|உரிமை மாற்றம் எதுவும் பதிவு செய்யப்படவில்லை.
Withdrawn entries|திரும்பப் பெற்ற பதிவுகள்
For professional review; not a finding on title|வல்லுநர் ஆய்வுக்கு; உரிமை குறித்த முடிவு அல்ல
The checks found nothing to raise. This does not clear the title.|சோதனைகளில் குறிப்பிட எதுவும் இல்லை. இது உரிமையைத் தெளிவானது எனச் சான்றளிக்காது.
Owners and relationships|உரிமையாளர்களும் தொடர்புகளும்
People, documents and other properties|நபர்கள், ஆவணங்கள், பிற சொத்துகள்
Person|நபர்
Position|நிலை
Acquired by|பெற்ற ஆவணம்
Transferred by|மாற்றிய ஆவணம்
Other properties|பிற சொத்துகள்
Current holder|தற்போதைய உரிமையாளர்
Earlier owner|முந்தைய உரிமையாளர்
Dispute|மறுப்புத் தெரிவி
Withdraw|திரும்பப் பெறு
Confirm|உறுதிசெய்
Note|குறிப்பு
Reason|காரணம்
Saved.|சேமிக்கப்பட்டது.
Type of instrument|ஆவண வகை
Previous owner (separate several with ;)|முந்தைய உரிமையாளர் (பலர் எனில் ; இட்டுப் பிரிக்கவும்)
New owner (separate several with ;)|புதிய உரிமையாளர் (பலர் எனில் ; இட்டுப் பிரிக்கவும்)
Date of transfer|மாற்றிய நாள்
Registration office|பதிவு அலுவலகம்
Supporting document|ஆதார ஆவணம்
Recorded by|பதிவு செய்தவர்
Checked by|சரிபார்த்தவர்
SAMPLE DATA: the cards below are not recorded information|மாதிரித் தரவு: கீழே உள்ள அட்டைகள் பதிவு செய்த தகவல் அல்ல
Settlement deed|செட்டில்மென்ட் பத்திரம்
Gift deed|தானப் பத்திரம்
Inheritance|வாரிசுரிமை
Release deed|விடுதலைப் பத்திரம்
Other instrument|பிற ஆவணம்
Partially verified|பகுதியளவு சரிபார்க்கப்பட்டது
Pending verification|சரிபார்ப்பு நிலுவை
Adverse finding|பாதகமான கண்டுபிடிப்பு
Disputed|மறுப்புள்ளது
Withdrawn|திரும்பப் பெறப்பட்டது
Recorded|பதிவு செய்யப்பட்டது
Ownership and title|உரிமையும் உரிமை ஆவணமும்
Parent documents|தாய்ப் பத்திரங்கள்
Current documents|தற்போதைய ஆவணங்கள்
Encumbrance records|வில்லங்கப் பதிவுகள்
Survey details|நில அளவை விவரங்கள்
Approvals|அனுமதிகள்
New owner|புதிய உரிமையாளர்
Subdivision number|உட்பிரிவு எண்
Latest holder in the recorded chain|பதிவுத் தொடரில் கடைசி உரிமையாளர்
Transfers recorded|பதிவான மாற்றங்கள்
Transfers verified|சரிபார்த்த மாற்றங்கள்
As entered at registration. Not yet checked against revenue records.|பதிவின்போது உள்ளிட்டபடி. வருவாய்ப் பதிவுகளுடன் இன்னும் சரிபார்க்கப்படவில்லை.
No parent document is recorded.|தாய்ப் பத்திரம் பதிவாகவில்லை.
Document files are not stored yet.|ஆவணக் கோப்புகள் இன்னும் சேமிக்கப்படுவதில்லை.
No encumbrance certificate has been recorded.|வில்லங்கச் சான்றிதழ் பதிவாகவில்லை.
No legal due diligence report.|சட்ட ஆய்வு அறிக்கை இல்லை.
No valuation report.|மதிப்பீட்டு அறிக்கை இல்லை.
No survey result has been recorded.|நில அளவை முடிவு பதிவாகவில்லை.
No court record search has been recorded.|நீதிமன்றப் பதிவுத் தேடல் பதிவாகவில்லை.
No approval record has been recorded.|அனுமதிப் பதிவு எதுவும் இல்லை.
Record how the current owner acquired the property|தற்போதைய உரிமையாளர் சொத்தைப் பெற்ற விதத்தைப் பதிவு செய்க
Have the recorded transfers verified|பதிவான மாற்றங்களைச் சரிபார்க்கச் செய்க
Resolve the title observations|உரிமை ஆவணக் குறிப்புகளைத் தீர்க்கவும்
Prepare a legal due diligence report|சட்ட ஆய்வு அறிக்கை தயாரிக்கவும்
Prepare a valuation report|மதிப்பீட்டு அறிக்கை தயாரிக்கவும்
Names differ slightly between documents|ஆவணங்களில் பெயர்கள் சிறிது வேறுபடுகின்றன
A transfer is dated before the transferor acquired the property|மாற்றுபவர் சொத்தைப் பெறும் முன்னரே மாற்றிய நாள் உள்ளது
No parent document shows how the transferor acquired the property|மாற்றியவர் சொத்தைப் பெற்றதற்கான தாய்ப் பத்திரம் இல்லை
The same owner transfers again; check the shares|அதே உரிமையாளர் மீண்டும் மாற்றுகிறார்; பங்குகளைச் சரிபார்க்கவும்
The extent transferred is larger than the extent received|பெற்ற அளவைவிட மாற்றிய அளவு அதிகம்
Survey number differs from the property record|சர்வே எண் சொத்துப் பதிவுடன் வேறுபடுகிறது
Entry is not yet verified|பதிவு இன்னும் சரிபார்க்கப்படவில்லை
Entry is disputed|பதிவு மறுக்கப்பட்டுள்ளது
The registered owner is not the latest holder in the recorded chain|பதிவு செய்த உரிமையாளர் தொடரின் கடைசி உரிமையாளர் அல்ல
Choose the type of instrument|ஆவண வகையைத் தேர்ந்தெடுக்கவும்
Name both the previous owner and the new owner|முந்தைய, புதிய உரிமையாளர் இருவரின் பெயரையும் தரவும்
Enter the date of the transfer; it cannot be in the future|மாற்றிய நாளைத் தரவும்; அது எதிர்காலத்தில் இருக்கக் கூடாது
Name the supporting document|ஆதார ஆவணத்தைக் குறிப்பிடவும்
The extent must be a number above zero|அளவு பூஜ்ஜியத்திற்கு மேற்பட்ட எண்ணாக இருக்க வேண்டும்
Choose a decision|முடிவைத் தேர்ந்தெடுக்கவும்
That step is not allowed for this entry's status|இந்தப் பதிவின் நிலையில் அந்தச் செயல் அனுமதியில்லை
Someone other than the person who recorded the entry must check it|பதிவு செய்தவர் அல்லாத ஒருவர் சரிபார்க்க வேண்டும்
Give the reason|காரணத்தைத் தரவும்
Ownership entry not found|உரிமைப் பதிவு காணப்படவில்லை
Undivided share with builder (2012 format)|கட்டுநருடன் பிரிபடாத பங்கு (2012 வடிவம்)
Short form: house or land|சுருக்க வடிவம்: வீடு அல்லது நிலம்
Land or independent house|நிலம் அல்லது தனி வீடு
Apartment with undivided share of land|பிரிபடாத நிலப் பங்குடன் அடுக்குமாடி வீடு
Settlement in favour of a family member|குடும்ப உறுப்பினருக்கான செட்டில்மென்ட்
Gift of immovable property|அசையாச் சொத்து தானம்
Partition between two co-owners|இரு கூட்டு உரிமையாளர்களுக்கிடையே பாகப்பிரிவினை
Release by a co-owner|கூட்டு உரிமையாளர் விடுதலை
Simple mortgage (possession stays with owner)|எளிய அடமானம் (சுவாதீனம் உரிமையாளரிடம்)
Residential lease|குடியிருப்புக் குத்தகை
Special power of attorney for a property|ஒரு சொத்துக்கான தனி அதிகாரப் பத்திரம்
Correction of a registered document|பதிவு செய்த ஆவணத்தில் திருத்தம்
Cancellation of a registered document|பதிவு செய்த ஆவணத்தை ரத்து செய்தல்
Date of document|ஆவண நாள்
Sale terms|விற்பனை நிபந்தனைகள்
How the first party got the property|முதல் தரப்பினருக்குச் சொத்து வந்த விதம்
Deeds & Documents|பத்திரங்கள் & ஆவணங்கள்
Draft a document|ஆவணம் தயாரி
Choose the document and template, fill in the details, check the preview and print.|ஆவணத்தையும் வார்ப்புருவையும் தேர்ந்து, விவரங்களை நிரப்பி, முன்பார்வையைச் சரிபார்த்து அச்சிடுக.
Document type|ஆவண வகை
Template|வார்ப்புரு
Copy and edit template|வார்ப்புருவை நகலெடுத்துத் திருத்து
Edit template|வார்ப்புருவைத் திருத்து
Delete template|வார்ப்புருவை நீக்கு
Delete this template?|இந்த வார்ப்புருவை நீக்கவா?
Template name|வார்ப்புருவின் பெயர்
Wording|வாசகம்
Save template|வார்ப்புருவைச் சேமி
Template saved.|வார்ப்புரு சேமிக்கப்பட்டது.
Template deleted.|வார்ப்புரு நீக்கப்பட்டது.
Document details saved.|ஆவண விவரங்கள் சேமிக்கப்பட்டன.
Include in the document|ஆவணத்தில் சேர்
Leave a blank line between paragraphs. Details go in double braces and appear in the form:|பத்திகளுக்கிடையே ஒரு வெற்று வரி விடவும். இரட்டை அடைப்புக்குள் உள்ள விவரங்கள் படிவத்தில் தோன்றும்:
This is a draft. Have an advocate or deed writer check the wording, stamp duty and registration before signing.|இது ஒரு வரைவு. கையெழுத்திடும் முன் வாசகம், முத்திரைத் தீர்வை, பதிவு ஆகியவற்றை வழக்கறிஞர் அல்லது பத்திர எழுத்தரிடம் சரிபார்க்கவும்.
Unknown document type|அறியாத ஆவண வகை
Name the template|வார்ப்புருவுக்குப் பெயரிடுக
The template is empty|வார்ப்புரு காலியாக உள்ளது
The template is too long|வார்ப்புரு மிக நீளமாக உள்ளது
Only your own templates can be changed|நீங்கள் உருவாக்கிய வார்ப்புருக்களை மட்டுமே மாற்றலாம்
Agreement of Sale|விற்பனை ஒப்பந்தம்
Settlement Deed|செட்டில்மென்ட் பத்திரம்
Gift Deed|தானப் பத்திரம்
Partition Deed|பாகப்பிரிவினைப் பத்திரம்
Release Deed|விடுதலைப் பத்திரம்
Mortgage Deed|அடமானப் பத்திரம்
Lease Deed|குத்தகைப் பத்திரம்
Rectification Deed|பிழைத்திருத்தப் பத்திரம்
Cancellation Deed|ரத்துப் பத்திரம்
Other terms|பிற நிபந்தனைகள்
Other details|பிற விவரங்கள்
Document being corrected or cancelled|திருத்தப்படும் அல்லது ரத்தாகும் ஆவணம்
Market value (Rs.)|சந்தை மதிப்பு (ரூ.)
Relationship to the first party|முதல் தரப்பினருடன் உறவு
How the property is jointly held|சொத்து கூட்டாக உள்ள விதம்
Share allotted to the first party|முதல் தரப்பினருக்கான பங்கு
Share allotted to the second party|இரண்டாம் தரப்பினருக்கான பங்கு
Share being released|விடுவிக்கப்படும் பங்கு
Loan amount (Rs.)|கடன் தொகை (ரூ.)
Interest rate (% a year)|வட்டி விகிதம் (ஆண்டுக்கு %)
Repayment period|திருப்பிச் செலுத்தும் காலம்
Monthly rent (Rs.)|மாத வாடகை (ரூ.)
Security deposit (Rs.)|முன்வைப்புத் தொகை (ரூ.)
Lease start date|குத்தகை தொடங்கும் நாள்
Lease period (months)|குத்தகைக் காலம் (மாதங்கள்)
Rent due by day of month|வாடகை செலுத்த வேண்டிய தேதி
Notice period|முன்னறிவிப்புக் காலம்
Powers given to the agent|முகவருக்கு வழங்கும் அதிகாரங்கள்
Power valid until|அதிகாரம் செல்லும் காலம்
Type of original document|மூல ஆவண வகை
Date of original document|மூல ஆவண நாள்
Original document number|மூல ஆவண எண்
Original document year|மூல ஆவண ஆண்டு
Original Sub-Registrar office|மூலப் பதிவு அலுவலகம்
Wording that is wrong|தவறான வாசகம்
Correct wording|சரியான வாசகம்
Reason for cancellation|ரத்துக்கான காரணம்
Amount to be returned (Rs.)|திருப்பித் தர வேண்டிய தொகை (ரூ.)
First party: Vendor|முதல் தரப்பு: விற்பவர்
Second party: Purchaser|இரண்டாம் தரப்பு: வாங்குபவர்
First party: Settlor|முதல் தரப்பு: செட்டில்மென்ட் எழுதிக்கொடுப்பவர்
Second party: Settlee|இரண்டாம் தரப்பு: செட்டில்மென்ட் பெறுபவர்
First party: Donor|முதல் தரப்பு: தானம் அளிப்பவர்
Second party: Donee|இரண்டாம் தரப்பு: தானம் பெறுபவர்
First party: First party|முதல் தரப்பு: முதல் தரப்பு
Second party: Second party|இரண்டாம் தரப்பு: இரண்டாம் தரப்பு
First party: Releasor|முதல் தரப்பு: விடுதலை எழுதிக்கொடுப்பவர்
Second party: Releasee|இரண்டாம் தரப்பு: விடுதலை பெறுபவர்
First party: Mortgagor|முதல் தரப்பு: அடமானம் வைப்பவர்
Second party: Mortgagee|இரண்டாம் தரப்பு: அடமானம் பெறுபவர்
First party: Lessor|முதல் தரப்பு: குத்தகைக்கு விடுபவர்
Second party: Lessee|இரண்டாம் தரப்பு: குத்தகைக்கு எடுப்பவர்
First party: Principal|முதல் தரப்பு: அதிகாரம் அளிப்பவர்
Second party: Agent|இரண்டாம் தரப்பு: அதிகாரம் பெறுபவர்
No source document is referenced.|எந்த ஆவணமும் மேற்கோள் காட்டப்படவில்லை.
Report Builder|அறிக்கை உருவாக்கி
Open Report Builder|அறிக்கை உருவாக்கியைத் திற
Choose a template, check the preview, send it for review and finalize it.|வார்ப்புருவைத் தேர்ந்து, முன்பார்வையைச் சரிபார்த்து, ஆய்வுக்கு அனுப்பி, இறுதி செய்க.
Saved reports|சேமித்த அறிக்கைகள்
New report|புதிய அறிக்கை
This version keeps reports only until the page is reloaded.|இந்தப் பதிப்பில் பக்கத்தை மீண்டும் ஏற்றும் வரை மட்டுமே அறிக்கைகள் இருக்கும்.
Report details|அறிக்கை விவரங்கள்
Report template|அறிக்கை வார்ப்புரு
Report title|அறிக்கைத் தலைப்பு
Sections to include|சேர்க்க வேண்டிய பகுதிகள்
always included|எப்போதும் சேரும்
Source documents to reference|மேற்கோள் காட்டும் ஆவணங்கள்
No documents are recorded for this property.|இந்தச் சொத்துக்கு ஆவணங்கள் பதிவாகவில்லை.
Opinion or final observations|கருத்து அல்லது இறுதிக் குறிப்புகள்
Assumptions|அனுமானங்கள்
Additional limitations|கூடுதல் வரம்புகள்
Revision notes|திருத்தக் குறிப்புகள்
Review and approval|ஆய்வும் ஒப்புதலும்
Your name|உங்கள் பெயர்
Reviewer|ஆய்வாளர்
Reviewer comment|ஆய்வாளர் கருத்து
Why is a revision needed?|திருத்தம் ஏன் தேவை?
Assigned reviewer|ஒதுக்கப்பட்ட ஆய்வாளர்
Save draft|வரைவைச் சேமி
Submit for review|ஆய்வுக்கு அனுப்பு
Approve|ஒப்புதல் அளி
Request changes|திருத்தம் கோரு
Finalize|இறுதி செய்
Start a new revision|புதிய பதிப்பைத் தொடங்கு
There is no sign-in yet, so names are not verified.|உள்நுழைவு வசதி இன்னும் இல்லை; எனவே பெயர்கள் சரிபார்க்கப்படுவதில்லை.
Finalize this report? It cannot be edited afterwards.|இந்த அறிக்கையை இறுதி செய்யவா? பின்னர் திருத்த முடியாது.
Submitted for review.|ஆய்வுக்கு அனுப்பப்பட்டது.
Draft saved.|வரைவு சேமிக்கப்பட்டது.
Report approved.|அறிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டது.
Sent back for changes.|திருத்தத்திற்காகத் திருப்பி அனுப்பப்பட்டது.
Report finalized.|அறிக்கை இறுதி செய்யப்பட்டது.
New revision created.|புதிய பதிப்பு உருவாக்கப்பட்டது.
Choose a report template|அறிக்கை வார்ப்புருவைத் தேர்வு செய்க
Enter your name|உங்கள் பெயரை உள்ளிடுக
Choose a reviewer|ஆய்வாளரைத் தேர்வு செய்க
The reviewer must be someone other than the author|ஆய்வாளர் ஆசிரியரைத் தவிர வேறொருவராக இருக்க வேண்டும்
Only the assigned reviewer can decide|ஒதுக்கப்பட்ட ஆய்வாளர் மட்டுமே முடிவு செய்ய முடியும்
Say what needs to change|என்ன திருத்த வேண்டும் என்று குறிப்பிடுக
Say why a revision is needed|திருத்தம் ஏன் தேவை என்று குறிப்பிடுக
This report can no longer be edited|இந்த அறிக்கையை இனி திருத்த முடியாது
Report not found|அறிக்கை கிடைக்கவில்லை
That step is not allowed for this report's status|இந்த நிலையில் உள்ள அறிக்கைக்கு அந்தச் செயல் அனுமதிக்கப்படாது
Only a finalized report can be revised|இறுதி செய்த அறிக்கையை மட்டுமே திருத்தப் பதிப்பாக்கலாம்
A revision of this report already exists|இந்த அறிக்கைக்கு ஏற்கெனவே திருத்தப் பதிப்பு உள்ளது
Reports created for this property|இந்தச் சொத்துக்கு உருவாக்கிய அறிக்கைகள்
Reports from Report Builder|அறிக்கை உருவாக்கியின் அறிக்கைகள்
Revision|பதிப்பு
Changes requested|திருத்தம் கோரப்பட்டது
Approved|ஒப்புதல் அளிக்கப்பட்டது
Finalized|இறுதி செய்யப்பட்டது
Superseded|மாற்றப்பட்டது
Property identification|சொத்து அடையாளம்
Ownership details|உடைமை விவரங்கள்
Ownership verification|உடைமைச் சரிபார்ப்பு
Title chain|உரிமைச் சங்கிலி
Parent document references|மூலப் பத்திரக் குறிப்புகள்
Sale deed details|விற்பனைப் பத்திர விவரங்கள்
Document register|ஆவணப் பதிவேடு
Encumbrance details|வில்லங்க விவரங்கள்
EC period covered|வில்லங்கச் சான்றிதழ் காலம்
Registered transactions|பதிவான பரிவர்த்தனைகள்
Release deeds|விடுதலைப் பத்திரங்கள்
Missing documents|விடுபட்ட ஆவணங்கள்
Document verification status|ஆவணச் சரிபார்ப்பு நிலை
Legal observations|சட்டக் குறிப்புகள்
Title-related risks|உரிமை சார்ந்த இடர்கள்
Legal reviewer comments|சட்ட ஆய்வாளர் கருத்துகள்
Final legal opinion|இறுதிச் சட்டக் கருத்து
Land measurements and built-up area|நில அளவுகளும் கட்டடப் பரப்பும்
Location information|இடத் தகவல்
Property condition|சொத்தின் நிலை
Comparable transactions|ஒப்பீட்டுப் பரிவர்த்தனைகள்
Valuation methodology|மதிப்பீட்டு முறை
Valuation assumptions|மதிப்பீட்டு அனுமானங்கள்
Valuer details|மதிப்பீட்டாளர் விவரங்கள்
Valuation summary|மதிப்பீட்டுச் சுருக்கம்
GIS and survey information|GIS & நில அளவைத் தகவல்
Risk analysis|இடர் பகுப்பாய்வு
Approvals and compliance|ஒப்புதல்களும் இணக்கமும்
Verification status|சரிபார்ப்பு நிலை
Compliance status|இணக்க நிலை
Final observations|இறுதிக் குறிப்புகள்
Scope and limitations|எல்லையும் வரம்புகளும்
Reports should use the latest approved data and preserve the exact source records, reviewer approvals, report version and issue date.|அறிக்கைகள் கடைசியாக ஒப்புதல் பெற்ற தகவலைப் பயன்படுத்த வேண்டும்; சரியான மூலப் பதிவுகள், ஒப்புதல்கள், பதிப்பு மற்றும் வழங்கிய நாள் பாதுகாக்கப்பட வேண்டும்.
Service requests for eligible revenue-record processes. The portal coordinates document preparation and application tracking; issuance or mutation remains with the competent revenue authority.|தகுதியுள்ள வருவாய்ப் பதிவுப் பணிகளுக்கான சேவைக் கோரிக்கைகள். ஆவணத் தயாரிப்பையும் விண்ணப்பக் கண்காணிப்பையும் தளம் ஒருங்கிணைக்கிறது; பட்டா வழங்கலும் மாற்றமும் உரிய வருவாய்த் துறையின் பொறுப்பு.
Select the instrument required. Drafts should be prepared or reviewed by an authorized deed writer / advocate, with stamp duty, registration requirements and local practice validated before execution.|தேவையான பத்திர வகையைத் தேர்வு செய்க. அங்கீகாரம் பெற்ற பத்திர எழுத்தர் அல்லது வழக்கறிஞர் வரைவைத் தயாரிக்க அல்லது ஆய்வு செய்ய வேண்டும்; நிறைவேற்றுவதற்கு முன் முத்திரைத் தீர்வை, பதிவுத் தேவைகள், உள்ளூர் நடைமுறை ஆகியவை சரிபார்க்கப்பட வேண்டும்.
Issued reports should be immutable. Corrections create a new version with a revision reason and full audit history.|வழங்கிய அறிக்கைகளை மாற்றக்கூடாது. திருத்தம் என்றால் காரணத்துடன் புதிய பதிப்பும் முழுத் தணிக்கை வரலாறும் தேவை.
Required next action|அடுத்து செய்ய வேண்டியது
Issued date|வழங்கிய நாள்
Switching property loads its own record and tabs|சொத்தை மாற்றினால் அதன் பதிவுகளும் தாவல்களும் ஏற்றப்படும்
The service request will inherit verified property particulars and linked source documents, then ask for missing party or transaction details.|சேவைக் கோரிக்கை சரிபார்த்த சொத்து விவரங்களையும் இணைந்த மூல ஆவணங்களையும் எடுத்துக்கொண்டு, விடுபட்ட தரப்பினர் அல்லது பரிவர்த்தனை விவரங்களைக் கேட்கும்.
Continue|தொடர்க
Sale Agreements|விற்பனை ஒப்பந்தங்கள்
Sale agreement|விற்பனை ஒப்பந்தம்
Fill in the details, check the preview, correct it and print.|விவரங்களை நிரப்பி, முன்பார்வையைச் சரிபார்த்து, திருத்தி அச்சிடுக.
Paper size|தாள் அளவு
Stamp space on page 1 (mm)|முதல் பக்கத்தில் முத்திரைத்தாள் இடம் (மி.மீ)
Save details|விவரங்களைச் சேமி
Edit text directly|வாசகத்தை நேரடியாகத் திருத்து
Finish editing text|திருத்தத்தை முடி
Discard text changes|வாசகத் திருத்தங்களை நீக்கு
Print / Save as PDF|அச்சிடு / PDF ஆகச் சேமி
Check before printing|அச்சிடும் முன் சரிபார்க்கவும்
Text changes are not saved. Print before leaving this page. The form is locked until you discard them.|வாசகத் திருத்தங்கள் சேமிக்கப்படாது. பக்கத்தை விட்டு வெளியேறும் முன் அச்சிடவும். திருத்தங்களை நீக்கும் வரை படிவம் பூட்டப்பட்டிருக்கும்.
The scanned pages give two Patta numbers: 3227 in the recital and 1073 in Schedule A. This draft uses 3227. Please confirm.|ஸ்கேன் செய்த பக்கங்களில் இரண்டு பட்டா எண்கள் உள்ளன: முகப்புரையில் 3227, அட்டவணை A-இல் 1073. இந்த வரைவில் 3227 பயன்படுத்தப்பட்டுள்ளது. உறுதிப்படுத்தவும்.
Agreement details saved.|ஒப்பந்த விவரங்கள் சேமிக்கப்பட்டன.
Include in the agreement|ஒப்பந்தத்தில் சேர்
Still blank|இன்னும் நிரப்பப்படாதவை
The advance is more than the sale price.|முன்பணம் விற்பனைத் தொகையை விட அதிகம்.
The undivided share is larger than the land extent.|பிரிபடாத பங்கு நிலப் பரப்பை விட அதிகம்.
The side measurements do not agree with the land extent.|பக்க அளவுகள் நிலப் பரப்புடன் பொருந்தவில்லை.
The site is called vacant, but a building is listed on it.|மனை காலி எனக் குறிப்பிடப்பட்டுள்ளது, ஆனால் அதில் கட்டடம் பதிவாகியுள்ளது.
Add the flat number and built-up area for Schedule C.|அட்டவணை C-க்கு குடியிருப்பு எண்ணையும் கட்டடப் பரப்பையும் சேர்க்கவும்.
Agreement date|ஒப்பந்த நாள்
Place of execution|ஆவணம் எழுதும் இடம்
Vendor name|விற்பவர் பெயர்
Purchaser name|வாங்குபவர் பெயர்
Undivided share|பிரிபடாத பங்கு
Total sale price|மொத்த விற்பனைத் தொகை
Execution|ஆவண நிறைவேற்றம்
Vendor (seller)|விற்பவர்
Power of Attorney|பொது அதிகாரப் பத்திரம்
Purchaser (buyer)|வாங்குபவர்
Property (Schedule A)|சொத்து (அட்டவணை A)
How the vendor got the property|விற்பவருக்குச் சொத்து கிடைத்த விதம்
Boundaries|எல்லைகள்
Measurements (feet)|அளவுகள் (அடி)
Sale terms (Schedule B)|விற்பனை நிபந்தனைகள் (அட்டவணை B)
Builder|கட்டுநர்
Apartment (Schedule C)|அடுக்குமாடிக் குடியிருப்பு (அட்டவணை C)
Witnesses|சாட்சிகள்
Title|அடைமொழி
Full name|முழுப் பெயர்
Relation|உறவுமுறை
Name of father or husband|தந்தை அல்லது கணவர் பெயர்
Age|வயது
Refer to vendor as|விற்பவரைக் குறிக்கும் சொல்
Power of Attorney date|அதிகாரப் பத்திர நாள்
Document number|ஆவண எண்
Year|ஆண்டு
Book|புத்தகம்
Sub-Registrar office|சார் பதிவாளர் அலுவலகம்
Description of site|மனை விளக்கம்
Plot number|மனை எண்
Street|தெரு
Locality|பகுதி
City|நகரம்
Land extent (sq.ft)|நிலப் பரப்பு (ச.அடி)
Building on the land|நிலத்தில் உள்ள கட்டடம்
Old survey number|பழைய சர்வே எண்
New sub-division survey number|புதிய உட்பிரிவு சர்வே எண்
Patta number|பட்டா எண்
Previous owner relation|முந்தைய உரிமையாளரின் உறவுமுறை
Sale deed document number|விற்பனைப் பத்திர ஆவண எண்
Deed date|பத்திர நாள்
Northern side (east to west)|வடபுறம் (கிழக்கு மேற்காக)
Southern side (east to west)|தென்புறம் (கிழக்கு மேற்காக)
Eastern side (north to south)|கீழ்புறம் (வடக்கு தெற்காக)
Western side (north to south)|மேல்புறம் (வடக்கு தெற்காக)
Undivided share of land (sq.ft)|பிரிபடாத நிலப் பங்கு (ச.அடி)
Total sale price (Rs.)|மொத்த விற்பனைத் தொகை (ரூ.)
Advance paid (Rs.)|செலுத்திய முன்பணம் (ரூ.)
Advance paid by|முன்பணம் செலுத்திய முறை
Cheque or transaction number|காசோலை அல்லது பரிவர்த்தனை எண்
Complete the sale within|விற்பனையை முடிக்க வேண்டிய காலம்
Firm name|நிறுவனப் பெயர்
Proprietor|உரிமையாளர்
Office address|அலுவலக முகவரி
Flat number|குடியிருப்பு எண்
Floor|தளம்
Block or apartment name|பிளாக் அல்லது குடியிருப்பின் பெயர்
Built-up area (sq.ft)|கட்டடப் பரப்பு (ச.அடி)
Super built-up area (sq.ft)|மொத்தக் கட்டடப் பரப்பு (ச.அடி)
Car parking|வாகன நிறுத்தம்
Witness 1: name and address|சாட்சி 1: பெயர் மற்றும் முகவரி
Witness 2: name and address|சாட்சி 2: பெயர் மற்றும் முகவரி
Encumbrance certificate|வில்லங்கச் சான்றிதழ்
Dashboard|முகப்புப் பலகை
Properties|சொத்துகள்
Verification Requests|சரிபார்ப்புக் கோரிக்கைகள்
Tasks & Approvals|பணிகள் & ஒப்புதல்கள்
Customers & Partners|வாடிக்கையாளர்கள் & கூட்டாளர்கள்
Reports & Analytics|அறிக்கைகள் & பகுப்பாய்வு
Reports & Documentation|அறிக்கைகள் & ஆவணமாக்கம்
Administration|நிர்வாகம்
Workspace|செயல்
Relationship & Insights|உறவுகள் & நுண்ணறிவு
Property Workspace|சொத்துச் செயல்பக்கம்
Land intelligence|நில நுண்ணறிவு
Land Intelligence Platform|நில நுண்ணறிவுத் தளம்
DEMO ORGANIZATION|மாதிரி நிறுவனம்
Enterprise workspace|நிறுவனச் செயல்பக்கம்
Menu|பட்டியல்
Help|உதவி
Search properties or IDs|சொத்து அல்லது எண்ணைத் தேடுக
Search properties|சொத்துகளைத் தேடுக
Search by property ID, name, owner, survey number or location…|சொத்து எண், பெயர், உரிமையாளர், சர்வே எண் அல்லது இடம் மூலம் தேடுக…
Help centre is not connected yet.|உதவி மையம் இன்னும் இணைக்கப்படவில்லை.
Not connected yet: demo only.|இன்னும் இணைக்கப்படவில்லை: மாதிரிக் காட்சி மட்டும்.
Page not found.|பக்கம் கிடைக்கவில்லை.
Go to the dashboard|முகப்புப் பலகைக்குச் செல்க
Not found|கிடைக்கவில்லை
Loading…|ஏற்றப்படுகிறது…
Close|மூடுக
Export|ஏற்றுமதி
Nothing to show.|காட்ட எதுவும் இல்லை.
No records yet for this property.|இந்தச் சொத்துக்கு இன்னும் பதிவுகள் இல்லை.
No actions yet.|இன்னும் செயல்கள் இல்லை.
Back to properties|சொத்துகளுக்குத் திரும்புக
Unknown section.|அறியாத பகுதி.
Go to the overview|மேலோட்டத்திற்குச் செல்க
Cannot reach the API. Is it running?|API-ஐ அணுக முடியவில்லை. அது இயங்குகிறதா?
Property not found|சொத்து கிடைக்கவில்லை
Unknown section|அறியாத பகுதி
Choose a registered property|பதிவு செய்த சொத்தைத் தேர்வு செய்க
Choose a service|சேவையைத் தேர்வு செய்க
Choose a listed service|பட்டியலிலுள்ள சேவையைத் தேர்வு செய்க
Invalid request|தவறான கோரிக்கை
Server error|சேவையகப் பிழை

A consolidated view of property records, verification activity and work in progress.|சொத்துப் பதிவுகள், சரிபார்ப்புச் செயல்பாடுகள் மற்றும் நடைபெறும் பணிகளின் ஒருங்கிணைந்த பார்வை.
Register property|சொத்தைப் பதிவு செய்க
Recent registered properties|சமீபத்தில் பதிவான சொத்துகள்
View all|அனைத்தும் காண்க
Open property|சொத்தைத் திறக்க
My work queue|எனது பணி வரிசை
Today|இன்று
Verification pipeline|சரிபார்ப்பு நிலைகள்
Current workload|தற்போதைய பணிச்சுமை
Recent activity|சமீபத்திய செயல்பாடு
Latest updates|புதிய தகவல்கள்
Registered Properties|பதிவான சொத்துகள்
Open Verification Requests|நிலுவையிலுள்ள சரிபார்ப்புக் கோரிக்கைகள்
Reports Completed|முடிந்த அறிக்கைகள்
Tasks Awaiting Action|நடவடிக்கைக்குக் காத்திருக்கும் பணிகள்
Across all service lines|அனைத்துச் சேவைப் பிரிவுகளிலும்
Legal review pending|சட்ட ஆய்வு நிலுவை
Documents awaiting review|ஆய்வுக்குக் காத்திருக்கும் ஆவணங்கள்
Valuation assignment|மதிப்பீட்டாளர் ஒதுக்கீடு
Approvals requiring action|நடவடிக்கை தேவைப்படும் ஒப்புதல்கள்
Property registration|சொத்துப் பதிவு
Document collection|ஆவணச் சேகரிப்பு
Legal verification|சட்டச் சரிபார்ப்பு
Valuation|மதிப்பீடு
Final report|இறுதி அறிக்கை
Property registered|சொத்து பதிவு செய்யப்பட்டது
EC document uploaded|வில்லங்கச் சான்றிதழ் பதிவேற்றப்பட்டது
Valuation assigned|மதிப்பீட்டாளர் ஒதுக்கப்பட்டார்
Legal review completed|சட்ட ஆய்வு முடிந்தது
Advocate approved|வழக்கறிஞர் ஒப்புதல்

Register properties once, then manage every verification activity from the property workspace.|சொத்தை ஒருமுறை பதிவு செய்து, அனைத்துச் சரிபார்ப்புப் பணிகளையும் சொத்தின் செயல்பக்கத்திலிருந்து நிர்வகிக்கவும்.
All property states|அனைத்து நிலைகளும்
Property state|சொத்தின் நிலை
Select a registered property to open its dedicated workspace.|பதிவான சொத்தைத் தேர்வு செய்து அதன் செயல்பக்கத்தைத் திறக்கவும்.
Registered properties|பதிவான சொத்துகள்
Location|இடம்
Current state|தற்போதைய நிலை
Total Properties|மொத்தச் சொத்துகள்
Across all portfolios|அனைத்துத் தொகுப்புகளிலும்
In Verification|சரிபார்ப்பில்
Active property workspaces|செயலிலுள்ள சொத்துச் செயல்பக்கங்கள்
Completed property reviews|முடிந்த சொத்து ஆய்வுகள்
Needs Attention|கவனம் தேவை
Open issues or missing data|தீராத சிக்கல்கள் அல்லது விடுபட்ட தகவல்

All property verification orders across the organization.|நிறுவனத்தின் அனைத்துச் சொத்துச் சரிபார்ப்பு ஆணைகள்.
New request|புதிய கோரிக்கை
Requests|கோரிக்கைகள்
Organization-wide view|நிறுவன அளவிலான பார்வை
Organization-wide|நிறுவன அளவில்
Reference|குறிப்பு எண்
Property|சொத்து
Service|சேவை
Assigned to|ஒதுக்கப்பட்டவர்
Requested|கோரப்பட்டது
Due|கெடு
Status|நிலை
Total requests|மொத்தக் கோரிக்கைகள்
Sample records|மாதிரிப் பதிவுகள்
Being worked|பணி நடக்கிறது
Not yet started|இன்னும் தொடங்கவில்லை
Closed|முடிக்கப்பட்டவை
Assigned work, pending reviews and approval queues.|ஒதுக்கப்பட்ட பணிகள், நிலுவை ஆய்வுகள் மற்றும் ஒப்புதல் வரிசைகள்.
New task|புதிய பணி
Work queue|பணி வரிசை
Task|பணி
Priority|முன்னுரிமை
Tasks|பணிகள்
High priority|உயர் முன்னுரிமை
Act first|முதலில் செய்க
Past due date|கெடு தாண்டியவை
Obtain missing parent deed link|விடுபட்ட தாய்ப் பத்திரத்தைப் பெறுக
Complete EC transaction review|வில்லங்கப் பரிவர்த்தனை ஆய்வை முடிக்க
Schedule site valuation inspection|நேரடி மதிப்பீட்டு ஆய்வைத் திட்டமிடுக
Request building approval copy|கட்டட அனுமதி நகலைக் கோருக
Customer organizations, advocates, valuers and lenders.|வாடிக்கையாளர் நிறுவனங்கள், வழக்கறிஞர்கள், மதிப்பீட்டாளர்கள் மற்றும் கடன் வழங்குநர்கள்.
Add organization|நிறுவனத்தைச் சேர்க்க
Organizations|நிறுவனங்கள்
ID|எண்
Organization|நிறுவனம்
Segment|பிரிவு
Contact|தொடர்பு
Users|பயனர்கள்
Working with us|எங்களுடன் பணிபுரிபவை
Setup in progress|அமைப்புப் பணி நடக்கிறது
Across organizations|அனைத்து நிறுவனங்களிலும்
Bank|வங்கி
Advocate|வழக்கறிஞர்
Broker|தரகர்
Liaison agent|தொடர்பு முகவர்
Brokers & partners|தரகர்கள் மற்றும் கூட்டாளர்கள்
Landowners|நில உரிமையாளர்கள்
Valuer|மதிப்பீட்டாளர்
Customer|வாடிக்கையாளர்
Chennai branch desk|சென்னைக் கிளை
Operations desk|செயல்பாட்டுப் பிரிவு

Portfolio-level reporting across registered properties.|பதிவான சொத்துகள் அனைத்துக்குமான தொகுப்பு அறிக்கைகள்.
Generate report|அறிக்கை உருவாக்குக
Recent reports|சமீபத்திய அறிக்கைகள்
Report|அறிக்கை
Issued|வழங்கப்பட்டது
Service performance|சேவைச் செயல்திறன்
Reports generated|உருவான அறிக்கைகள்
Average turnaround|சராசரி முடிப்புக் காலம்
SLA achievement|SLA நிறைவேற்றம்
Open observations|தீராத குறிப்புகள்
Across all properties|அனைத்துச் சொத்துகளிலும்
Document processing|ஆவணச் செயலாக்கம்
Final report delivery|இறுதி அறிக்கை வழங்கல்
Property verification report|சொத்துச் சரிபார்ப்பு அறிக்கை
Preliminary title summary|முதற்கட்ட உரிமைச் சுருக்கம்

Cross-property report library, finalized documents and deed-writing service requests.|அனைத்துச் சொத்துகளின் அறிக்கை நூலகம், இறுதி ஆவணங்கள் மற்றும் பத்திரம் எழுதும் சேவைக் கோரிக்கைகள்.
New document request|புதிய ஆவணக் கோரிக்கை
Report library|அறிக்கை நூலகம்
Report ID|அறிக்கை எண்
Report type|அறிக்கை வகை
Version|பதிப்பு
Issue status|வழங்கல் நிலை
Open|திறக்க
Document services|ஆவணச் சேவைகள்
Request management|கோரிக்கை நிர்வாகம்
Request|கோருக
Stage|கட்டம்
Start a service from a registered property|பதிவான சொத்திலிருந்து சேவையைத் தொடங்குக
Select property first|முதலில் சொத்தைத் தேர்வு செய்க
The request inherits verified property particulars, then asks for missing party or transaction details.|சரிபார்த்த சொத்து விவரங்கள் கோரிக்கையில் தானாகச் சேரும்; விடுபட்ட நபர் அல்லது பரிவர்த்தனை விவரங்கள் பின்னர் கேட்கப்படும்.
Choose property and service|சொத்தையும் சேவையையும் தேர்வு செய்க
Issued reports|வழங்கிய அறிக்கைகள்
Across registered properties|பதிவான சொத்துகளில்
Drafts awaiting approval|ஒப்புதலுக்குக் காத்திருக்கும் வரைவுகள்
Reviewer action required|ஆய்வாளர் நடவடிக்கை தேவை
Deed-writing requests|பத்திரம் எழுதும் கோரிக்கைகள்
Active service requests|செயலிலுள்ள சேவைக் கோரிக்கைகள்
Patta service requests|பட்டா சேவைக் கோரிக்கைகள்
Application assistance|விண்ணப்ப உதவி
Comprehensive Property Report|முழுமையான சொத்து அறிக்கை
Legal Due Diligence|சட்ட முன் ஆய்வு
Legal Due Diligence Report|சட்ட முன் ஆய்வு அறிக்கை
Valuation Report|மதிப்பீட்டு அறிக்கை

Users, roles, service templates and integrations.|பயனர்கள், பொறுப்புகள், சேவை வார்ப்புருக்கள் மற்றும் இணைப்புகள்.
Invite user|பயனரை அழைக்க
Users and roles|பயனர்களும் பொறுப்புகளும்
Name|பெயர்
Role|பொறுப்பு
Access|அணுகல்
Integrations|இணைப்புகள்
Service templates|சேவை வார்ப்புருக்கள்
Configurable|அமைக்கத்தக்கது
Administrator|நிர்வாகி
All modules|அனைத்துப் பகுதிகள்
Operations|செயல்பாடுகள்
Documents and tasks|ஆவணங்களும் பணிகளும்
Invited|அழைக்கப்பட்டார்
Document storage|ஆவணச் சேமிப்பகம்
Not connected|இணைக்கப்படவில்லை
OCR and extraction|OCR மற்றும் தகவல் பிரித்தெடுப்பு
Map provider|வரைபட வழங்குநர்
Identity provider|அடையாளச் சேவை வழங்குநர்
Payment gateway|கட்டண நுழைவாயில்
Encumbrance review|வில்லங்க ஆய்வு

Property name|சொத்தின் பெயர்
Property type|சொத்து வகை
Address|முகவரி
Registered owner|பதிவு உரிமையாளர்
Survey number|சர்வே எண்
Extent|பரப்பளவு
Village|கிராமம்
Taluk|வட்டம்
District|மாவட்டம்
Sub-Registrar Office|சார் பதிவாளர் அலுவலகம்
PIN code|அஞ்சல் குறியீடு
Save property|சொத்தைச் சேமிக்க
New verification request|புதிய சரிபார்ப்புக் கோரிக்கை
Create request|கோரிக்கையை உருவாக்குக
New document service request|புதிய ஆவணச் சேவைக் கோரிக்கை
The request uses the property's recorded particulars. Missing party or transaction details are collected afterwards.|சொத்தில் பதிவான விவரங்கள் பயன்படுத்தப்படும். விடுபட்ட நபர் அல்லது பரிவர்த்தனை விவரங்கள் பின்னர் பெறப்படும்.
Legal due diligence|சட்ட முன் ஆய்வு
Property valuation|சொத்து மதிப்பீடு

A complete, property-specific record for legal, document, valuation and transaction work.|சட்டம், ஆவணம், மதிப்பீடு மற்றும் பரிவர்த்தனைப் பணிகளுக்கான சொத்தின் முழுப் பதிவு.
Add document|ஆவணத்தைச் சேர்க்க
Registered property|பதிவான சொத்து
Edit property|சொத்தைத் திருத்துக
New verification|புதிய சரிபார்ப்பு
Selected property|தேர்ந்த சொத்து
Property sections|சொத்துப் பகுதிகள்
Property reference|சொத்துக் குறிப்பு எண்
Overview|மேலோட்டம்
Ownership & Title|உடைமை & உரிமை
Documents|ஆவணங்கள்
Encumbrance|வில்லங்கம்
Legal Review|சட்ட ஆய்வு
GIS & Survey|GIS & நில அளவை
Risk|இடர்
Risk Analysis|இடர் பகுப்பாய்வு
Litigation|வழக்குகள்
Approvals & Compliance|அனுமதிகள் & விதிப்பின்பற்றல்
Transactions|பரிவர்த்தனைகள்
Activity Log|செயல்பாட்டுப் பதிவு
Reports & Services|அறிக்கைகள் & சேவைகள்

Residential|குடியிருப்பு
Independent house|தனி வீடு
Commercial|வணிகம்
Office|அலுவலகம்
Vacant land|காலி நிலம்
Residential plot|குடியிருப்பு மனை
Apartment|அடுக்குமாடிக் குடியிருப்பு
Verification in progress|சரிபார்ப்பு நடக்கிறது
Documents pending|ஆவணங்கள் நிலுவை
Verified|சரிபார்க்கப்பட்டது
Valuation scheduled|மதிப்பீடு திட்டமிடப்பட்டது
Moderate|மிதமானது
Low|குறைவு
High|அதிகம்
Medium|நடுத்தரம்
Legal review|சட்ட ஆய்வு
Completed|முடிந்தது
In progress|நடைபெறுகிறது
Pending|நிலுவை
Overdue|தாமதம்
Active|செயலில்
Onboarding|சேர்க்கை நடக்கிறது
Draft|வரைவு
Needs review|ஆய்வு தேவை

Property particulars|சொத்து விவரங்கள்
Registry profile|பதிவேட்டு விவரம்
Property status & readiness|சொத்தின் நிலை & தயார்நிலை
Current workflow stage|தற்போதைய பணிக் கட்டம்
Risk classification|இடர் வகைப்பாடு
Valuation pending|மதிப்பீடு நிலுவை
Last updated|கடைசியாகப் புதுப்பித்தது
Document completeness|ஆவண முழுமை
Completion is based on the property checklist. It does not indicate legal clearance.|இந்த அளவு சொத்துச் சரிபார்ப்புப் பட்டியலை அடிப்படையாகக் கொண்டது. சட்ட ரீதியாகத் தடையில்லை என்று பொருளல்ல.
Outstanding actions|நிலுவைச் செயல்கள்
Property work queue|சொத்துப் பணி வரிசை
Property milestones|சொத்தின் முக்கியக் கட்டங்கள்
Lifecycle tracking|காலவரிசைக் கண்காணிப்பு
Property ID|சொத்து எண்
Land extent|நிலப் பரப்பளவு
Registration jurisdiction|பதிவு எல்லை
Not finalized|இறுதியாகவில்லை
Confirm survey extent against FMB|FMB-உடன் சர்வே பரப்பளவை உறுதி செய்க
Registry profile created|பதிவேட்டு விவரம் உருவானது
Documents received|பெறப்பட்ட ஆவணங்கள்
Legal review assigned|சட்ட ஆய்வு ஒதுக்கப்பட்டது
Awaiting inspection allocation|ஆய்வாளர் ஒதுக்கீட்டுக்குக் காத்திருக்கிறது
Just registered|இப்போது பதிவானது

Current ownership|தற்போதைய உடைமை
Edit ownership|உடைமையைத் திருத்துக
Owner / Party|உரிமையாளர் / தரப்பினர்
Ownership type|உடைமை வகை
Share|பங்கு
Evidence|சான்று
Verification|சரிபார்ப்பு
Title chain summary|உரிமைத் தொடர் சுருக்கம்
Historical ownership|முந்தைய உடைமை
Title document register|உரிமை ஆவணப் பதிவேடு
Add title document|உரிமை ஆவணத்தைச் சேர்க்க
Document|ஆவணம்
Instrument type|பத்திர வகை
Execution / registration|எழுதிய / பதிவு நாள்
Parties|தரப்பினர்
Review result|ஆய்வு முடிவு
Title review findings|உரிமை ஆய்வுக் கண்டறிவுகள்
As per deed|பத்திரத்தின்படி
Sale Deed|கிரையப் பத்திரம்
Review|ஆய்வு
Other co-owners|பிற இணை உரிமையாளர்கள்
Undivided land interests|பிரிக்கப்படாத நிலப் பங்கு
As per registered deeds|பதிவான பத்திரங்களின்படி
Parent deeds|தாய்ப் பத்திரங்கள்
To verify|சரிபார்க்க வேண்டும்
Current conveyance|தற்போதைய உரிமை மாற்றம்
Sale deed in current owner's name|தற்போதைய உரிமையாளர் பெயரிலுள்ள கிரையப் பத்திரம்
Source document required|மூல ஆவணம் தேவை
Prior conveyance|முந்தைய உரிமை மாற்றம்
Parent deed / previous transfer|தாய்ப் பத்திரம் / முந்தைய மாற்றம்
Before 2012|2012-க்கு முன்
Verify|சரிபார்க்க
Earlier title|அதற்கும் முந்தைய உரிமை
Historical root of title|உரிமையின் ஆரம்ப மூலம்
Lookback period to be established|ஆய்வுக் காலம் நிர்ணயிக்கப்பட வேண்டும்
Sale Deed – 2012|கிரையப் பத்திரம் – 2012
Conveyance|உரிமை மாற்றப் பத்திரம்
Details to extract|விவரங்கள் எடுக்க வேண்டும்
Seller → Current owner|விற்றவர் → தற்போதைய உரிமையாளர்
Indexed|அட்டவணைப்படுத்தப்பட்டது
Parent Deed|தாய்ப் பத்திரம்
Date / document no. pending|நாள் / ஆவண எண் நிலுவை
Previous owners|முந்தைய உரிமையாளர்கள்
Missing link|தொடர் விடுபட்டுள்ளது
Settlement / Partition|செட்டில்மெண்ட் / பாகப் பிரிவினை
If applicable|பொருந்தினால்
if applicable|பொருந்தினால்
Not yet provided|இன்னும் வழங்கப்படவில்லை
Family / co-owners|குடும்பத்தினர் / இணை உரிமையாளர்கள்
Not assessed|மதிப்பிடப்படவில்லை
Legal heir / release|வாரிசு / விடுதலைப் பத்திரம்
Heirs / releasors|வாரிசுகள் / விடுதலை அளித்தவர்கள்
Confirm continuous chain of title for the required lookback period.|தேவையான காலத்திற்கு உரிமைத் தொடர் இடைவெளியின்றி உள்ளதை உறுதி செய்க.
Verify legal capacity and identity of each transferor.|ஒவ்வொரு உரிமை மாற்றியவரின் சட்டத் தகுதியையும் அடையாளத்தையும் சரிபார்க்க.
Reconcile undivided share with parent land and other units.|பிரிக்கப்படாத பங்கை மூல நிலம் மற்றும் பிற அலகுகளுடன் ஒப்பிடுக.
Check whether any release, partition, settlement or inheritance instrument affects title.|விடுதலை, பாகப் பிரிவினை, செட்டில்மெண்ட் அல்லது வாரிசு ஆவணம் ஏதேனும் உரிமையைப் பாதிக்கிறதா எனப் பார்க்க.

Across this property|இந்தச் சொத்தில்
Reviewer approved|ஆய்வாளர் ஒப்புதல் பெற்றவை
AI extraction pending|AI தகவல் பிரிப்பு நிலுவை
OCR / metadata review|OCR / தகவல் ஆய்வு
Missing / requested|விடுபட்டவை / கோரியவை
Checklist gaps|பட்டியலில் விடுபாடுகள்
Property document register|சொத்து ஆவணப் பதிவேடு
Upload documents|ஆவணங்களைப் பதிவேற்றுக
Document name|ஆவணப் பெயர்
Category|வகைப்பாடு
Date|நாள்
Pages|பக்கங்கள்
Extraction|தகவல் பிரிப்பு
Document quality & control|ஆவணத் தரம் & கட்டுப்பாடு
Title deed|உரிமைப் பத்திரம்
Extracted|பிரித்தெடுக்கப்பட்டது
Encumbrance Certificate|வில்லங்கச் சான்றிதழ்
Processing|செயலாக்கத்தில்
In review|ஆய்வில்
Patta Extract|பட்டா நகல்
Revenue|வருவாய்த் துறை
FMB Sketch|FMB வரைபடம்
Survey|நில அளவை
Not started|தொடங்கவில்லை
Building Approval|கட்டட அனுமதி
Planning|திட்டமிடல்
Property Tax Receipt|சொத்து வரி ரசீது
Tax|வரி
OCR text searchable|OCR உரையைத் தேட முடிகிறது
Complete|முழுமை
Page sequence complete|பக்க வரிசை முழுமை
Image clarity checked|படத் தெளிவு பார்க்கப்பட்டது
Metadata reviewed|ஆவணத் தகவல் ஆய்வு செய்யப்பட்டது
Version history retained|பதிப்பு வரலாறு பாதுகாக்கப்பட்டது
Source authenticity reviewed|மூல உண்மைத்தன்மை ஆய்வு

EC coverage|வில்லங்கச் சான்று உள்ளடக்கும் காலம்
Requested lookback period|கோரிய ஆய்வுக் காலம்
Entries detected|கண்டறிந்த பதிவுகள்
Illustrative extraction|மாதிரித் தகவல்
Mortgage entries|அடமானப் பதிவுகள்
Requires instrument review|பத்திர ஆய்வு தேவை
Unresolved matches|பொருந்தாத பதிவுகள்
Reconciliation required|ஒப்பிட்டுச் சரிசெய்ய வேண்டும்
Encumbrance certificate details|வில்லங்கச் சான்றிதழ் விவரங்கள்
Upload / replace EC|வில்லங்கச் சான்றைப் பதிவேற்றுக / மாற்றுக
EC transaction entries|வில்லங்கப் பரிவர்த்தனைப் பதிவுகள்
Extracted entries require source verification|பிரித்தெடுத்த பதிவுகளை மூல ஆவணத்துடன் சரிபார்க்க வேண்டும்
Document / Entry|ஆவணம் / பதிவு
Type|வகை
Executant → Claimant|எழுதிக் கொடுத்தவர் → பெற்றவர்
Consideration|கிரயத் தொகை
Reconciliation checks|ஒப்பீட்டுச் சோதனைகள்
Encumbrance observations|வில்லங்கக் குறிப்புகள்
An EC is not a complete substitute for all forms of legal, equitable or unregistered claims. Findings require professional review.|வில்லங்கச் சான்றிதழ் அனைத்துச் சட்ட ரீதியான அல்லது பதிவு செய்யப்படாத உரிமைக் கோரல்களையும் காட்டாது. கண்டறிவுகளை நிபுணர் ஆய்வு செய்ய வேண்டும்.
Assign EC review|வில்லங்க ஆய்வை ஒதுக்குக
EC period|வில்லங்கக் காலம்
EC reference|வில்லங்கச் சான்று எண்
Pending extraction|இன்னும் எடுக்கப்படவில்லை
Property identifiers|சொத்து அடையாளங்கள்
verify|சரிபார்க்க
Search scope|தேடல் எல்லை
Registered transactions in selected period|தேர்ந்த காலத்தில் பதிவான பரிவர்த்தனைகள்
Review status|ஆய்வு நிலை
Preliminary extraction|முதற்கட்டத் தகவல்
not certified|சான்றளிக்கப்படவில்லை
Sale deed|கிரையப் பத்திரம்
No. pending|எண் நிலுவை
Sale|விற்பனை
Match deed|பத்திரத்துடன் ஒப்பிடுக
Mortgage entry|அடமானப் பதிவு
pending|நிலுவை
Mortgage|அடமானம்
Borrower → Lender|கடன் பெற்றவர் → கடன் கொடுத்தவர்
Not extracted|எடுக்கப்படவில்லை
Investigate|விசாரிக்க வேண்டும்
Release|விடுதலை
Lender → Owner|கடன் கொடுத்தவர் → உரிமையாளர்
Check linkage|தொடர்பைச் சரிபார்க்க
Other entry|பிற பதிவு
unclassified|வகைப்படுத்தப்படவில்லை
Unknown|தெரியவில்லை
Parties to verify|தரப்பினரைச் சரிபார்க்க வேண்டும்
Unclassified|வகைப்படுத்தப்படாதது
EC owner names against title deeds|வில்லங்கச் சான்றிலுள்ள பெயர்களைப் பத்திரங்களுடன் ஒப்பிடுதல்
Survey and subdivision references|சர்வே மற்றும் உட்பிரிவு எண்கள்
Mortgage and release linkage|அடமானம் – விடுதலை தொடர்பு
Document number and SRO validation|ஆவண எண் மற்றும் சார் பதிவாளர் அலுவலகச் சரிபார்ப்பு
Search period continuity|தேடல் காலத்தின் தொடர்ச்சி

Legal review stage|சட்ட ஆய்வுக் கட்டம்
Title review|உரிமை ஆய்வு
Advocate assigned|வழக்கறிஞர் ஒதுக்கப்பட்டார்
Checklist items|பட்டியல் உருப்படிகள்
Opinion status|சட்டக் கருத்தின் நிலை
Draft pending|வரைவு நிலுவை
Not approved|ஒப்புதல் இல்லை
Legal due diligence checklist|சட்ட முன் ஆய்வுப் பட்டியல்
Assigned legal professional|ஒதுக்கப்பட்ட சட்ட நிபுணர்
Manage assignment|ஒதுக்கீட்டை நிர்வகிக்க
Legal observations & requisitions|சட்டக் குறிப்புகளும் கோரிக்கைகளும்
Add observation|குறிப்பைச் சேர்க்க
Ref|எண்
Observation|குறிப்பு
Severity|தீவிரம்
Owner|பொறுப்பாளர்
Legal opinion preparation|சட்டக் கருத்துத் தயாரிப்பு
Final legal opinion must be prepared and approved by the appointed qualified advocate.|இறுதிச் சட்டக் கருத்தை நியமிக்கப்பட்ட தகுதியுள்ள வழக்கறிஞரே தயாரித்து ஒப்புதல் அளிக்க வேண்டும்.
Identity and KYC of owner|உரிமையாளரின் அடையாளம் மற்றும் KYC
Reviewed|ஆய்வு செய்யப்பட்டது
Current title deed verification|தற்போதைய உரிமைப் பத்திரச் சரிபார்ப்பு
Parent deed chain / lookback|தாய்ப் பத்திரத் தொடர் ஆய்வு
EC and encumbrance analysis|வில்லங்கப் பகுப்பாய்வு
Patta / revenue record consistency|பட்டா / வருவாய்ப் பதிவுப் பொருத்தம்
FMB / survey extent verification|FMB / சர்வே பரப்பளவுச் சரிபார்ப்பு
Planning and building approvals|மனை மற்றும் கட்டட அனுமதிகள்
Litigation, acquisition and restriction searches|வழக்கு, கையகப்படுத்தல் மற்றும் தடைத் தேடல்கள்
Firm|சட்ட நிறுவனம்
Assigned on|ஒதுக்கிய நாள்
Target date|இலக்கு நாள்
Review scope|ஆய்வு எல்லை
Title, EC, revenue records|உரிமை, வில்லங்கம், வருவாய்ப் பதிவுகள்
Approval authority|ஒப்புதல் அதிகாரி
Senior legal reviewer|மூத்த சட்ட ஆய்வாளர்
Parent deed chain link to be produced|தாய்ப் பத்திரத் தொடரைச் சமர்ப்பிக்க வேண்டும்
Parent deed missing|தாய்ப் பத்திரம் இல்லை
EC mortgage entry requires release linkage|அடமானப் பதிவுக்கு விடுதலைப் பதிவு தேவை
EC entry 2016|2016 வில்லங்கப் பதிவு
Under review|ஆய்வில் உள்ளது
Survey extent to be reconciled with FMB|சர்வே பரப்பளவை FMB-உடன் ஒப்பிட வேண்டும்
Sale deed / FMB|கிரையப் பத்திரம் / FMB
Surveyor|நில அளவையர்
Property description and instructions|சொத்து விவரமும் அறிவுறுத்தல்களும்
Drafted|வரையப்பட்டது
Documents examined and search period|ஆய்வு செய்த ஆவணங்களும் தேடல் காலமும்
Title flow and ownership findings|உரிமைத் தொடர் மற்றும் உடைமைக் கண்டறிவுகள்
Encumbrance and litigation findings|வில்லங்கம் மற்றும் வழக்குக் கண்டறிவுகள்
Qualifications, requisitions and limitations|நிபந்தனைகள், கோரிக்கைகள் மற்றும் வரம்புகள்
Advocate conclusion and signature|வழக்கறிஞரின் முடிவும் கையொப்பமும்

Valuation purpose|மதிப்பீட்டின் நோக்கம்
Bank / lender use|வங்கி / கடன் பயன்பாடு
Inspection status|ஆய்வு நிலை
Site visit not completed|நேரடி ஆய்வு முடியவில்லை
Assignment proposed|ஒதுக்கீடு முன்மொழிவு
Report status|அறிக்கை நிலை
Not issued|வழங்கப்படவில்லை
Awaiting assessment|மதிப்பீட்டுக்குக் காத்திருக்கிறது
Property measurement & characteristics|சொத்தின் அளவுகளும் தன்மைகளும்
Building age|கட்டடத்தின் வயது
To be confirmed|உறுதி செய்யப்பட வேண்டும்
Road width|சாலை அகலம்
Site verification|நேரடிச் சரிபார்ப்பு
Parking|வாகன நிறுத்தம்
Approval status|அனுமதி நிலை
CMDA / DTCP documents to review|CMDA / DTCP ஆவணங்களை ஆய்வு செய்ய வேண்டும்
Valuation type|மதிப்பீட்டு வகை
Market / mortgage|சந்தை / அடமானம்
Inspection date|ஆய்வு நாள்
To be scheduled|திட்டமிடப்பட வேண்டும்
Report due date|அறிக்கைக் கெடு
Lender reference|கடன் வழங்குநர் குறிப்பு
Not linked|இணைக்கப்படவில்லை
Methodology|மதிப்பீட்டு முறை
Comparable market + cost approach|சந்தை ஒப்பீடு + செலவு அடிப்படை
Valuation assignment|மதிப்பீட்டாளர் ஒதுக்கீடு
Schedule inspection|ஆய்வைத் திட்டமிடுக
Valuation working sheet|மதிப்பீட்டுக் கணக்குத் தாள்
Values pending professional assessment|நிபுணர் மதிப்பீட்டுக்குப் பின் தொகைகள் நிரப்பப்படும்
Component|கூறு
Basis|அடிப்படை
Quantity / rate|அளவு / விகிதம்
Value|மதிப்பு
Comparable property analysis|ஒப்பீட்டுச் சொத்துப் பகுப்பாய்வு
Comparable|ஒப்பீடு
Area|பரப்பு
Rate|விலை விகிதம்
Adjustment|சரிக்கட்டல்
Land value|நில மதிப்பு
Comparable sales|ஒத்த விற்பனைகள்
Market comparables|சந்தை ஒப்பீடுகள்
Building replacement cost|கட்டட மறுகட்டுமானச் செலவு
Built-up area × rate|கட்டடப் பரப்பு × விகிதம்
Measurement and specification|அளவீடும் விவரக்குறிப்பும்
Depreciation|தேய்மானம்
Age and condition|வயதும் நிலையும்
Inspection findings|ஆய்வுக் கண்டறிவுகள்
Other improvements|பிற மேம்பாடுகள்
As applicable|பொருந்தும் வகையில்
Site photographs|இடத்தின் புகைப்படங்கள்
Market value|சந்தை மதிப்பு
Valuer's conclusion|மதிப்பீட்டாளரின் முடிவு
Signed valuation report|கையொப்பமிட்ட மதிப்பீட்டு அறிக்கை
Realizable / distress value|உடனடி விற்பனை மதிப்பு
Lender methodology|கடன் வழங்குநரின் முறை
Valuer approval|மதிப்பீட்டாளர் ஒப்புதல்
Nearby locality|அருகிலுள்ள பகுதி

Parcel map & location|மனை வரைபடமும் அமைவிடமும்
Map integration pending|வரைபட இணைப்பு நிலுவை
Interactive cadastral map|ஊடாடும் நில வரைபடம்
Connect licensed map tiles and verified parcel geometry.|உரிமம் பெற்ற வரைபடத்தையும் சரிபார்த்த மனை எல்லைகளையும் இணைக்கவும்.
Survey particulars|நில அளவை விவரங்கள்
Boundary and measurement schedule|எல்லை மற்றும் அளவு அட்டவணை
Boundary|எல்லை
As per document|ஆவணத்தின்படி
Site / survey observation|நேரடி / அளவைக் குறிப்பு
Match status|பொருத்த நிலை
Spatial due diligence layers|இடம்சார் ஆய்வு அடுக்குகள்
Subdivision|உட்பிரிவு
To be extracted from records|பதிவுகளிலிருந்து எடுக்க வேண்டும்
FMB reference|FMB குறிப்பு
Not uploaded|பதிவேற்றப்படவில்லை
Latitude / Longitude|அட்சரேகை / தீர்க்கரேகை
Awaiting geocoding|இடக் குறியீட்டுக்குக் காத்திருக்கிறது
Parcel geometry|மனை எல்லை வடிவம்
Not mapped|வரைபடத்தில் இல்லை
North|வடக்கு
South|தெற்கு
East|கிழக்கு
West|மேற்கு
Pending deed extraction|பத்திரத்திலிருந்து எடுக்கப்பட வேண்டும்
Pending survey|அளவீடு நிலுவை
FMB sketch overlay|FMB வரைபட மேற்பொருத்தம்
Revenue parcel boundary|வருவாய்ப் பதிவு எல்லை
Road access and width|சாலை வசதியும் அகலமும்
Water body proximity|நீர்நிலை அருகாமை
Master plan / zoning|முழுமைத் திட்டம் / நில வகைப்பாடு
Flood / CRZ / restriction overlays|வெள்ளம் / CRZ / தடை அடுக்குகள்
Data source required|தரவு மூலம் தேவை

Property risk profile|சொத்தின் இடர் விவரம்
Illustrative score. Configure weighted rules and evidence requirements before production use.|இது மாதிரி மதிப்பெண். உண்மைப் பயன்பாட்டுக்கு முன் விதிகளையும் சான்றுத் தேவைகளையும் அமைக்க வேண்டும்.
Title continuity|உரிமைத் தொடர்ச்சி
Survey consistency|சர்வே பொருத்தம்
Planning compliance|திட்ட விதிப்பின்பற்றல்
Litigation exposure|வழக்கு இடர்
Risk register|இடர் பதிவேடு
Risk ID|இடர் எண்
Finding|கண்டறிவு
Parent deed link not established|தாய்ப் பத்திரத் தொடர்பு நிறுவப்படவில்லை
Legal team|சட்டக் குழு
EC entry needs mortgage release confirmation|அடமான விடுதலை உறுதிப்படுத்தப்பட வேண்டும்
Survey extent comparison pending|சர்வே பரப்பளவு ஒப்பீடு நிலுவை
Approval documents incomplete|அனுமதி ஆவணங்கள் முழுமையில்லை
Risk treatment and resolution tracking|இடர் தீர்வுக் கண்காணிப்பு
Assign responsible reviewer|பொறுப்பு ஆய்வாளரை நியமிக்க
Attach supporting evidence|ஆதாரச் சான்றை இணைக்க
Record mitigation / clarification|தீர்வு / விளக்கத்தைப் பதிவு செய்க
Independent reviewer validation|தனி ஆய்வாளர் சரிபார்ப்பு
Close finding with audit trail|தணிக்கைப் பதிவுடன் கண்டறிவை முடிக்க
Workflow step|பணிப் படி

Cases identified|கண்டறிந்த வழக்குகள்
Search not connected|தேடல் இணைக்கப்படவில்லை
Court orders|நீதிமன்ற உத்தரவுகள்
No source uploaded|மூல ஆவணம் பதிவேற்றப்படவில்லை
Next hearing|அடுத்த விசாரணை
Not available|கிடைக்கவில்லை
Required|தேவை
Search scope to approve|தேடல் எல்லைக்கு ஒப்புதல் தேவை
Property litigation register|சொத்து வழக்குப் பதிவேடு
Add case|வழக்கைச் சேர்க்க
Case reference|வழக்கு எண்
Court / forum|நீதிமன்றம் / மன்றம்
Case type|வழக்கு வகை
Last event|கடைசி நிகழ்வு
No verified case linked|சரிபார்த்த வழக்கு எதுவும் இணைக்கப்படவில்லை
A blank case register does not mean the property is litigation-free.|பதிவேடு காலியாக இருப்பது சொத்தில் வழக்கே இல்லை என்று பொருளல்ல.
Case document repository|வழக்கு ஆவணக் காப்பகம்
Owner / party name search|உரிமையாளர் / தரப்பினர் பெயர்த் தேடல்
Property address and survey references|சொத்து முகவரியும் சர்வே எண்களும்
Relevant court jurisdictions|தொடர்புடைய நீதிமன்ற எல்லைகள்
Case status and order review|வழக்கு நிலை மற்றும் உத்தரவு ஆய்வு
Attachment / stay order review|ஜப்தி / தடை உத்தரவு ஆய்வு
To be assigned|ஒதுக்கப்பட வேண்டும்
Plaint / petition|வழக்குரை / மனு
Written statement|எதிர்வாத உரை
Interim applications|இடைக்கால மனுக்கள்
Final judgment / decree|இறுதித் தீர்ப்பு / தீர்ப்பாணை
Appeal / execution proceedings|மேல்முறையீடு / நிறைவேற்று நடவடிக்கைகள்

Planning, building and statutory approvals|மனை, கட்டட மற்றும் சட்டப்பூர்வ அனுமதிகள்
Add approval|அனுமதியைச் சேர்க்க
Approval / certificate|அனுமதி / சான்றிதழ்
Authority|அதிகார அமைப்பு
Validity|செல்லுபடிக் காலம்
Compliance observations|விதிப்பின்பற்றல் குறிப்புகள்
Layout / planning approval|மனைப் பிரிவு / திட்ட அனுமதி
CMDA / DTCP|CMDA / DTCP
TNRERA|TNRERA
To be extracted|எடுக்கப்பட வேண்டும்
Document required|ஆவணம் தேவை
Building plan approval|கட்டட வரைபட அனுமதி
Local planning authority|உள்ளூர் திட்டக் குழுமம்
RERA registration|RERA பதிவு
Applicability check|பொருந்துமா எனச் சோதிக்க
To assess|மதிப்பிட வேண்டும்
Completion certificate|கட்டுமான நிறைவுச் சான்றிதழ்
Competent authority|உரிய அதிகாரி
Not provided|வழங்கப்படவில்லை
Missing|இல்லை
Occupancy certificate|குடியிருப்புத் தகுதிச் சான்றிதழ்
Property tax assessment|சொத்து வரி விதிப்பு
Local body|உள்ளாட்சி அமைப்பு
Current year|நடப்பு ஆண்டு
Approved plan versus existing construction|அனுமதித்த வரைபடமும் தற்போதைய கட்டுமானமும்
Floor / unit configuration consistency|தளம் / அலகு அமைப்புப் பொருத்தம்
Land use and zoning|நிலப் பயன்பாடும் வகைப்பாடும்
Setback and FSI / FAR compliance|பக்க இடைவெளி மற்றும் FSI / FAR விதிகள்
Tax assessment and dues|வரி விதிப்பும் நிலுவையும்
Review required|ஆய்வு தேவை

Known transfer events|அறிந்த உரிமை மாற்றங்கள்
Illustrative title history|மாதிரி உரிமை வரலாறு
Current transaction|நடப்புப் பரிவர்த்தனை
None|இல்லை
No sale workflow open|விற்பனைப் பணி எதுவும் இல்லை
Registration status|பதிவு நிலை
Historical|முந்தையது
Current deed indexed|தற்போதைய பத்திரம் அட்டவணையில்
Transfer review|உரிமை மாற்ற ஆய்வு
Chain validation required|தொடர் சரிபார்ப்பு தேவை
Historical transaction register|முந்தைய பரிவர்த்தனைப் பதிவேடு
Record transaction|பரிவர்த்தனையைப் பதிவு செய்க
Instrument|பத்திரம்
Registration ref.|பதிவுக் குறிப்பு
Transferor|உரிமை மாற்றியவர்
Transferee|உரிமை பெற்றவர்
Current transaction workspace|நடப்புப் பரிவர்த்தனைப் பணிகள்
Previous owner|முந்தைய உரிமையாளர்
Current owner|தற்போதைய உரிமையாளர்
Parent conveyance|மூல உரிமை மாற்றம்
Details pending|விவரங்கள் நிலுவை
Historical owner|பழைய உரிமையாளர்
Buyer / seller KYC|வாங்குபவர் / விற்பவர் KYC
Agreement and sale deed draft|ஒப்பந்தம் மற்றும் கிரையப் பத்திர வரைவு
Advance and consideration tracking|முன்பணம் மற்றும் கிரயத் தொகைக் கண்காணிப்பு
Loan closure / encumbrance clearance|கடன் முடிப்பு / வில்லங்க நீக்கம்
Registration appointment|பதிவுக்கான நேரம் ஒதுக்கீடு
Post-registration ownership update|பதிவுக்குப் பின் உரிமையாளர் பெயர் மாற்றம்
Not initiated|தொடங்கப்படவில்லை

Complete property audit trail|சொத்தின் முழுத் தணிக்கைப் பதிவு
Chronological events|காலவரிசை நிகழ்வுகள்
Property record created|சொத்துப் பதிவு உருவானது
Registry entry established|பதிவேட்டில் சேர்க்கப்பட்டது
System|அமைப்பு
Sale deed uploaded|கிரையப் பத்திரம் பதிவேற்றப்பட்டது
Document repository|ஆவணக் காப்பகம்
Operations user|செயல்பாட்டுப் பயனர்
Patta extract uploaded|பட்டா நகல் பதிவேற்றப்பட்டது
OCR completed|OCR முடிந்தது
EC uploaded|வில்லங்கச் சான்று பதிவேற்றப்பட்டது
Extraction processing|தகவல் பிரிப்பு நடக்கிறது
Legal verification assigned|சட்டச் சரிபார்ப்பு ஒதுக்கப்பட்டது
Admin|நிர்வாகி
Risk observation created|இடர் குறிப்பு உருவானது
Legal reviewer|சட்ட ஆய்வாளர்

Finalized reports|இறுதி அறிக்கைகள்
Available for issue|வழங்கத் தயார்
Draft reports|வரைவு அறிக்கைகள்
Awaiting reviewer approval|ஆய்வாளர் ஒப்புதலுக்குக் காத்திருப்பு
Service requests|சேவைக் கோரிக்கைகள்
Patta / deed preparation|பட்டா / பத்திரத் தயாரிப்பு
Pending customer inputs|வாடிக்கையாளர் தகவல் நிலுவை
Required to proceed|தொடர இவை தேவை
Property report generation|சொத்து அறிக்கை உருவாக்கம்
Generate from approved property data|ஒப்புதல் பெற்ற சொத்துத் தகவலிலிருந்து உருவாக்குக
Reports should use the latest approved data and preserve the source records, reviewer approvals, report version and issue date.|அறிக்கைகள் கடைசியாக ஒப்புதல் பெற்ற தகவலைப் பயன்படுத்த வேண்டும்; மூலப் பதிவுகள், ஒப்புதல்கள், பதிப்பு மற்றும் வழங்கிய நாள் பாதுகாக்கப்பட வேண்டும்.
Included information|உள்ளடங்கும் தகவல்
Data readiness|தகவல் தயார்நிலை
Action|செயல்
Ready for review|ஆய்வுக்குத் தயார்
Legal sign-off pending|சட்ட ஒப்புதல் நிலுவை
Preview report|அறிக்கை முன்பார்வை
Property Valuation Report|சொத்து மதிப்பீட்டு அறிக்கை
Open valuation|மதிப்பீட்டைத் திறக்க
Encumbrance & Document Report|வில்லங்கம் & ஆவண அறிக்கை
Property Verification Certificate|சொத்துச் சரிபார்ப்புச் சான்றிதழ்
Approval required|ஒப்புதல் தேவை
Prepare certificate|சான்றிதழ் தயாரிக்க
Data required|தகவல் தேவை
Property profile, ownership, title chain, EC, approvals, valuation and risk summary|சொத்து விவரம், உடைமை, உரிமைத் தொடர், வில்லங்கம், அனுமதிகள், மதிப்பீடு மற்றும் இடர் சுருக்கம்
Title flow, document examination, EC findings, legal observations and advocate opinion|உரிமைத் தொடர், ஆவண ஆய்வு, வில்லங்கக் கண்டறிவுகள், சட்டக் குறிப்புகள் மற்றும் வழக்கறிஞர் கருத்து
Land/building calculation, comparables, inspection, photographs and valuer conclusion|நில / கட்டடக் கணக்கீடு, ஒப்பீடுகள், ஆய்வு, புகைப்படங்கள் மற்றும் மதிப்பீட்டாளர் முடிவு
EC coverage, transaction entries, document index and discrepancies|வில்லங்கக் காலம், பரிவர்த்தனைப் பதிவுகள், ஆவண அட்டவணை மற்றும் முரண்பாடுகள்
Defined checks completed, exclusions, source references and approval status|முடித்த சோதனைகள், விலக்குகள், மூலக் குறிப்புகள் மற்றும் ஒப்புதல் நிலை
Report generation preview only. Final issue requires authorized approval.|இது முன்பார்வை மட்டும். இறுதி அறிக்கைக்கு அங்கீகரிக்கப்பட்ட ஒப்புதல் தேவை.
Patta services|பட்டா சேவைகள்
Revenue record assistance|வருவாய்ப் பதிவு உதவி
The portal coordinates document preparation and application tracking; issuance or mutation remains with the revenue authority.|ஆவணத் தயாரிப்பையும் விண்ணப்பக் கண்காணிப்பையும் இத்தளம் ஒருங்கிணைக்கும்; பட்டா வழங்குதலும் பெயர் மாற்றமும் வருவாய்த் துறையின் அதிகாரம்.
Patta application / new patta assistance|புதிய பட்டா விண்ணப்ப உதவி
Patta transfer / name transfer|பட்டா பெயர் மாற்றம்
Joint patta to individual patta assistance|கூட்டுப் பட்டாவிலிருந்து தனிப் பட்டா
Subdivision / separate patta request|உட்பிரிவு / தனிப் பட்டா கோரிக்கை
Patta correction / rectification support|பட்டா திருத்த உதவி
Patta status and document retrieval assistance|பட்டா நிலை மற்றும் ஆவணம் பெற உதவி
New application|புதிய விண்ணப்பம்
Ownership transfer|உரிமை மாற்றம்
Joint ownership changes|கூட்டு உடைமை மாற்றம்
Survey subdivision|சர்வே உட்பிரிவு
Name / extent / classification correction|பெயர் / பரப்பளவு / வகைப்பாடு திருத்தம்
Application tracking|விண்ணப்பக் கண்காணிப்பு
Pathiram / deed-writing services|பத்திரம் எழுதும் சேவைகள்
Drafting & registration support|வரைவு மற்றும் பதிவு உதவி
Drafts should be prepared or reviewed by an authorized deed writer or advocate, with stamp duty and registration requirements validated before execution.|அங்கீகாரம் பெற்ற பத்திர எழுத்தர் அல்லது வழக்கறிஞர் வரைவைத் தயாரிக்க அல்லது ஆய்வு செய்ய வேண்டும்; எழுதிக் கொடுக்கும் முன் முத்திரைத் தீர்வையும் பதிவுத் தேவைகளும் உறுதி செய்யப்பட வேண்டும்.
Sale deed / conveyance deed|கிரையப் பத்திரம்
Agreement of sale|கிரைய ஒப்பந்தம்
Settlement deed / gift deed|செட்டில்மெண்ட் / தானப் பத்திரம்
Partition deed|பாகப் பிரிவினைப் பத்திரம்
Release deed / relinquishment|விடுதலைப் பத்திரம்
Mortgage deed / loan document|அடமானப் பத்திரம் / கடன் ஆவணம்
Lease deed / rental agreement|குத்தகைப் பத்திரம் / வாடகை ஒப்பந்தம்
Power of attorney|பொது அதிகாரப் பத்திரம்
Rectification deed|பிழைத்திருத்தப் பத்திரம்
Cancellation deed|ரத்துப் பத்திரம்
Encumbrance certificate retrieval|வில்லங்கச் சான்றிதழ் பெறுதல்
Document drafting workflow|ஆவண வரைவுப் பணி
New deed-writing request|புதிய பத்திரக் கோரிக்கை
Request ID|கோரிக்கை எண்
Assigned professional|ஒதுக்கப்பட்ட நிபுணர்
Current stage|தற்போதைய கட்டம்
Next action|அடுத்த செயல்
Revenue service coordinator|வருவாய்ச் சேவை ஒருங்கிணைப்பாளர்
Upload latest patta & registered deed|புதிய பட்டாவையும் பதிவான பத்திரத்தையும் பதிவேற்றுக
Awaiting documents|ஆவணங்களுக்குக் காத்திருப்பு
Advocate / deed writer pending|வழக்கறிஞர் / பத்திர எழுத்தர் ஒதுக்கப்படவில்லை
Initial review|முதற்கட்ட ஆய்வு
Confirm parties and consideration|தரப்பினரையும் கிரயத் தொகையையும் உறுதி செய்க
Operations team|செயல்பாட்டுக் குழு
Operations Team|செயல்பாட்டுக் குழு
Download result|முடிவைப் பதிவிறக்குக
Unassigned|ஒதுக்கப்படவில்லை
Request received|கோரிக்கை பெறப்பட்டது
Provide party and transaction details|தரப்பினர் மற்றும் பரிவர்த்தனை விவரங்களை வழங்குக
Drafting instruction checklist|வரைவு அறிவுறுத்தல் பட்டியல்
Finalized document vault|இறுதி ஆவணப் பெட்டகம்
Approved by|ஒப்புதல் அளித்தவர்
File status|கோப்பு நிலை
Issued reports should be immutable. Corrections create a new version with a revision reason and audit history.|வழங்கிய அறிக்கையை மாற்றக்கூடாது. திருத்தங்கள் காரணத்துடனும் தணிக்கைப் பதிவுடனும் புதிய பதிப்பாக உருவாக வேண்டும்.
Confirm instrument type and transaction purpose|பத்திர வகையையும் பரிவர்த்தனை நோக்கத்தையும் உறுதி செய்தல்
Verify identity and capacity of all parties|அனைத்துத் தரப்பினரின் அடையாளத்தையும் தகுதியையும் சரிபார்த்தல்
Validate property schedule against title documents|சொத்து விவர அட்டவணையை உரிமை ஆவணங்களுடன் ஒப்பிடுதல்
Confirm survey number, boundaries, extent and UDS|சர்வே எண், எல்லைகள், பரப்பளவு, UDS உறுதி செய்தல்
Check consideration, payment terms and possession|கிரயத் தொகை, செலுத்தும் விதிமுறை, சுவாதீனம் சரிபார்த்தல்
Review stamp duty and registration fee estimate|முத்திரைத் தீர்வை, பதிவுக் கட்டண மதிப்பீடு ஆய்வு
Professional review and customer approval|நிபுணர் ஆய்வும் வாடிக்கையாளர் ஒப்புதலும்
Execution, registration and final scan upload|எழுதிக் கொடுத்தல், பதிவு செய்தல், இறுதி நகல் பதிவேற்றம்
Property Intelligence Report|சொத்து நுண்ணறிவு அறிக்கை
Awaiting approval|ஒப்புதலுக்குக் காத்திருப்பு
Advocate review pending|வழக்கறிஞர் ஆய்வு நிலுவை
Registered Sale Deed – source|பதிவான கிரையப் பத்திரம் – மூலம்
Original scan|மூல நகல்
Source document|மூல ஆவணம்
Archived|காப்பகத்தில்
Apps|செயலிகள்
Mobile field app for site visits: a clickable wireframe with sample data.|கள ஆய்வுக்கான கைபேசிச் செயலி: மாதிரித் தரவுடன் சொடுக்கிப் பார்க்கக்கூடிய வரைவு.
Clickable prototype|இயங்கும் மாதிரி
All screens|அனைத்துத் திரைகள்
Property Field App|சொத்துக் கள ஆய்வுச் செயலி
How the screens connect|திரைகள் எப்படி இணைகின்றன
Phone has signal|கைபேசியில் சிக்னல் உள்ளது
Job list|பணிப் பட்டியல்
Property detail|சொத்து விவரம்
Site visit form|கள ஆய்வுப் படிவம்
Sync|ஒத்திசைவு
Combined report|ஒருங்கிணைந்த அறிக்கை
Assigned properties with their sync status.|ஒதுக்கப்பட்ட சொத்துகளும் அவற்றின் ஒத்திசைவு நிலையும்.
Legal records pulled in by office staff, past visits and directions.|அலுவலகப் பணியாளர்கள் பெற்ற சட்டப் பதிவுகள், முந்தைய ஆய்வுகள் மற்றும் வழிகாட்டுதல்.
Location, checklist, photos and notes, filled on site and saved offline.|இடம், சரிபார்ப்புப் பட்டியல், படங்கள், குறிப்புகள்: களத்தில் நிரப்பி, இணையமின்றிச் சேமிக்கப்படும்.
Visits saved on the phone are sent when there is signal.|கைபேசியில் சேமித்த ஆய்வுகள் சிக்னல் கிடைத்ததும் அனுப்பப்படும்.
Legal records and field findings merged into one score. Prepared in the office and viewed on the phone.|சட்டப் பதிவுகளும் கள ஆய்வு முடிவுகளும் ஒரே மதிப்பெண்ணாக இணைக்கப்படும். அலுவலகத்தில் தயாரித்து, கைபேசியில் பார்க்கப்படும்.
Property Visits|சொத்து ஆய்வுகள்
Property Details|சொத்து விவரங்கள்
Record Visit|ஆய்வைப் பதிவு செய்க
Property Report|சொத்து அறிக்கை
Visits|ஆய்வுகள்
Online|இணைப்பில்
Offline|இணைப்பில்லை
Back|பின்செல்க
All|அனைத்தும்
Not visited|ஆய்வு செய்யவில்லை
Saved, not synced|சேமிப்பு, ஒத்திசையவில்லை
Synced|ஒத்திசைந்தது
Search visits|ஆய்வுகளைத் தேடுக
Get directions|வழியைக் காட்டு
Legal record summary|சட்டப் பதிவுச் சுருக்கம்
Latest visit|சமீபத்திய ஆய்வு
Patta|பட்டா
Deed match|பத்திரப் பொருத்தம்
Guideline value|வழிகாட்டி மதிப்பு
On file|கோப்பில் உள்ளது
No encumbrance|வில்லங்கம் இல்லை
Matches owner|உரிமையாளருடன் பொருந்துகிறது
Matches record|பதிவுடன் பொருந்துகிறது
Pending review|ஆய்வு நிலுவை
Not received|பெறப்படவில்லை
Construction stage|கட்டுமான நிலை
Boundary matches record|எல்லை பதிவுடன் பொருந்துகிறது
Boundary matches record?|எல்லை பதிவுடன் பொருந்துகிறதா?
Photos attached|இணைத்த படங்கள்
No visit recorded yet.|இன்னும் ஆய்வு பதிவாகவில்லை.
Record a site visit|கள ஆய்வைப் பதிவு செய்க
View combined report|ஒருங்கிணைந்த அறிக்கையைக் காண்க
Occupancy status|குடியிருப்பு நிலை
Under construction|கட்டுமானத்தில்
Needs repair|பழுது தேவை
Owner-occupied|உரிமையாளர் வசிக்கிறார்
Tenant|வாடகைதாரர்
Vacant|காலியாக உள்ளது
Locked|பூட்டியுள்ளது
Yes|ஆம்
No|இல்லை
Unsure|உறுதியில்லை
Photos|படங்கள்
Front|முகப்பு
Interior|உட்புறம்
Notes|குறிப்புகள்
Anything else worth recording|பதிவு செய்ய வேண்டிய வேறு விவரங்கள்
Save visit (offline)|ஆய்வைச் சேமி (இணையமின்றி)
Choose stage, occupancy and boundary to save.|சேமிக்க, கட்டுமானம், குடியிருப்பு, எல்லை ஆகியவற்றைத் தேர்வு செய்க.
Visit saved on the phone.|ஆய்வு கைபேசியில் சேமிக்கப்பட்டது.
All visits synced.|அனைத்து ஆய்வுகளும் ஒத்திசைக்கப்பட்டன.
No signal: visits stay on the phone|சிக்னல் இல்லை: ஆய்வுகள் கைபேசியிலேயே இருக்கும்
Waiting to sync|ஒத்திசைக்கக் காத்திருப்பவை
Everything is synced.|அனைத்தும் ஒத்திசைக்கப்பட்டன.
Sync now|இப்போது ஒத்திசை
The report is available after a site visit.|கள ஆய்வுக்குப் பிறகே அறிக்கை கிடைக்கும்.
Overall confidence score|ஒட்டுமொத்த நம்பக மதிப்பெண்
Legal records + site visit combined|சட்டப் பதிவுகளும் கள ஆய்வும் சேர்ந்தது
Legal check|சட்டச் சரிபார்ப்பு முடிவு
Field visit findings|கள ஆய்வுக் கண்டறிவுகள்
Estimated value|உத்தேச மதிப்பு
Guideline-based|வழிகாட்டி மதிப்பின்படி
Market-adjusted|சந்தை நிலவரப்படி
Download PDF report|PDF அறிக்கையைப் பதிவிறக்குக
Complete the visit checklist|ஆய்வுப் பட்டியலை நிறைவு செய்க
Email|மின்னஞ்சல்
Password|கடவுச்சொல்
Sign in|உள்நுழைக
Sign out|வெளியேறு
Ask your administrator for an account or a new password.|கணக்கு அல்லது புதிய கடவுச்சொல்லுக்கு உங்கள் நிர்வாகியை அணுகவும்.
Please sign in|உள்நுழையவும்
The email or password is not right|மின்னஞ்சல் அல்லது கடவுச்சொல் சரியில்லை
Too many attempts. Try again in a few minutes.|பல முறை முயற்சிக்கப்பட்டது. சில நிமிடங்கள் கழித்து மீண்டும் முயற்சிக்கவும்.
You do not have permission to do this|இதைச் செய்ய உங்களுக்கு அனுமதி இல்லை
Change password|கடவுச்சொல்லை மாற்று
Current password|தற்போதைய கடவுச்சொல்
New password|புதிய கடவுச்சொல்
Password changed.|கடவுச்சொல் மாற்றப்பட்டது.
The current password is not right|தற்போதைய கடவுச்சொல் சரியில்லை
The password needs at least 10 characters, with a capital letter, a small letter and a number|கடவுச்சொல்லில் குறைந்தது 10 எழுத்துகள், ஒரு பெரிய எழுத்து, ஒரு சிறிய எழுத்து, ஒரு எண் இருக்க வேண்டும்
Deed writer|பத்திர எழுத்தர்
Accounts|கணக்குகள்
Services|சேவைகள்
Document templates|ஆவண வார்ப்புருக்கள்
External connections|வெளி இணைப்புகள்
Accounts, services, document templates and connections to outside services.|கணக்குகள், சேவைகள், ஆவண வார்ப்புருக்கள் மற்றும் வெளிச் சேவை இணைப்புகள்.
＋ Add account|＋ கணக்கு சேர்
Add account|கணக்கு சேர்
Disabled|முடக்கப்பட்டது
Edit|திருத்து
Save|சேமி
Accounts are disabled, not deleted, so history stays attributable. No email is sent: give the password to the person yourself.|கணக்குகள் நீக்கப்படாமல் முடக்கப்படுகின்றன; வரலாறு யாருடையது என்பது மாறாது. மின்னஞ்சல் அனுப்பப்படாது: கடவுச்சொல்லை நீங்களே அந்த நபருக்குத் தெரிவிக்கவும்.
Sign-in history|உள்நுழைவு வரலாறு
Latest 30|சமீபத்திய 30
When|எப்போது
Event|நிகழ்வு
Signed in|உள்நுழைந்தார்
Signed out|வெளியேறினார்
Sign-in refused|உள்நுழைவு மறுக்கப்பட்டது
Locked out|தற்காலிகமாகப் பூட்டப்பட்டது
Password changed|கடவுச்சொல் மாற்றப்பட்டது
New password (leave blank to keep)|புதிய கடவுச்சொல் (மாற்ற வேண்டாமெனில் காலியாக விடவும்)
Account is active|கணக்கு செயலில் உள்ளது
Properties this person may see|இவர் பார்க்கக்கூடிய சொத்துகள்
Enter the person's name|நபரின் பெயரை உள்ளிடவும்
That name is already used|அந்தப் பெயர் ஏற்கனவே பயன்பாட்டில் உள்ளது
Enter a valid email address|சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்
That email address is already used|அந்த மின்னஞ்சல் ஏற்கனவே பயன்பாட்டில் உள்ளது
You cannot disable your own account or change your own role|உங்கள் சொந்தக் கணக்கை முடக்கவோ பொறுப்பை மாற்றவோ முடியாது
Services offered|வழங்கப்படும் சேவைகள்
＋ Add service|＋ சேவை சேர்
Add service|சேவை சேர்
Edit service|சேவையைத் திருத்து
Fee (₹)|கட்டணம் (₹)
Days|நாட்கள்
Offered|வழங்கப்படுகிறது
Not offered|வழங்கப்படவில்லை
Service name|சேவையின் பெயர்
Document it drafts|உருவாக்கும் ஆவணம்
Description|விளக்கம்
Turnaround days|முடிக்க ஆகும் நாட்கள்
Offered to customers|வாடிக்கையாளர்களுக்கு வழங்கப்படுகிறது
Deed drafting|பத்திரம் எழுதுதல்
Name the service|சேவைக்குப் பெயரிடவும்
Choose a category|வகையைத் தேர்ந்தெடுக்கவும்
Choose the document type|ஆவண வகையைத் தேர்ந்தெடுக்கவும்
The fee cannot be negative|கட்டணம் எதிர்மறையாக இருக்க முடியாது
Which templates are offered, and which is chosen first|எந்த வார்ப்புருக்கள் வழங்கப்படும், எது முதலில் தேர்வாகும்
Built in|உள்ளமைந்தது
Added by your organisation|உங்கள் நிறுவனம் சேர்த்தது
Default|இயல்புநிலை
Template wording is edited on the Deeds & Documents page.|வார்ப்புரு வாசகத்தைப் பத்திரங்கள் & ஆவணங்கள் பக்கத்தில் திருத்தலாம்.
Keep at least one template for each document type|ஒவ்வொரு ஆவண வகைக்கும் குறைந்தது ஒரு வார்ப்புருவை வைத்திருக்கவும்
Offer the template before making it the default|இயல்புநிலையாக்கும் முன் வார்ப்புருவை வழங்கலில் சேர்க்கவும்
＋ Add connection|＋ இணைப்பு சேர்
Add connection|இணைப்பு சேர்
Configure connection|இணைப்பை அமை
Configure|அமை
Test|சோதி
Testing…|சோதிக்கிறது…
Settings and a connection test only. No feature sends data to these services yet.|அமைப்புகளும் இணைப்புச் சோதனையும் மட்டுமே. எந்த வசதியும் இன்னும் இந்தச் சேவைகளுக்குத் தரவை அனுப்புவதில்லை.
No address set|முகவரி அமைக்கப்படவில்லை
Last test|கடைசிச் சோதனை
Switched on|இயக்கத்தில்
Switched off|அணைக்கப்பட்டுள்ளது
Connection answered.|இணைப்பு பதிலளித்தது.
Connection failed.|இணைப்பு தோல்வி.
Service address|சேவை முகவரி
Sign-in method|அங்கீகார முறை
No key|சாவி இல்லை
API key in a header|தலைப்பில் API சாவி
Bearer token|Bearer டோக்கன்
User name and password|பயனர் பெயரும் கடவுச்சொல்லும்
Time limit (seconds)|கால வரம்பு (விநாடிகள்)
Header name|தலைப்புப் பெயர்
User name|பயனர் பெயர்
Key or password|சாவி அல்லது கடவுச்சொல்
Saved. Leave blank to keep it.|சேமிக்கப்பட்டுள்ளது. மாற்ற வேண்டாமெனில் காலியாக விடவும்.
Remove the saved key|சேமித்த சாவியை நீக்கு
Land records|நில ஆவணங்கள்
Land records (Patta, EC)|நில ஆவணங்கள் (பட்டா, EC)
Court records|நீதிமன்ற ஆவணங்கள்
SMS|குறுஞ்செய்தி
Other|மற்றவை
Name the connection|இணைப்புக்குப் பெயரிடவும்
Choose how to sign in to the service|சேவையில் அங்கீகரிக்கும் முறையைத் தேர்ந்தெடுக்கவும்
Enter a web address starting with https://|https:// எனத் தொடங்கும் இணைய முகவரியை உள்ளிடவும்
Use https so the key is not sent in clear text|சாவி வெளிப்படையாக அனுப்பப்படாதிருக்க https பயன்படுத்தவும்
Give the header name that carries the key|சாவியைக் கொண்டு செல்லும் தலைப்புப் பெயரைத் தரவும்
The address changed, so enter the key again|முகவரி மாறியதால் சாவியை மீண்டும் உள்ளிடவும்
Give the address before switching the connection on|இணைப்பை இயக்கும் முன் முகவரியைத் தரவும்
Enter the key before switching the connection on|இணைப்பை இயக்கும் முன் சாவியை உள்ளிடவும்
Give the address before testing|சோதிக்கும் முன் முகவரியைத் தரவும்
Oldest first.|பழையது முதலில்.
No files are stored yet, and participants cannot sign in: staff preview what each participant would see.|கோப்புகள் இன்னும் சேமிக்கப்படுவதில்லை; பங்கேற்பாளர்கள் உள்நுழைய முடியாது: ஒவ்வொருவரும் என்ன பார்ப்பார்கள் என்பதைப் பணியாளர்கள் முன்னோட்டமிடலாம்.
Review notes, drafts and working history are not included in this view. It is not a clearance of title.|ஆய்வுக் குறிப்புகள், வரைவுகள், பணி வரலாறு ஆகியவை இந்தக் காட்சியில் இல்லை. இது உரிமைத் தெளிவுச் சான்று அல்ல.
Uploaded documents|பதிவேற்றிய ஆவணங்கள்
＋ Upload document|＋ ஆவணம் பதிவேற்று
Upload document|ஆவணம் பதிவேற்று
Upload|பதிவேற்று
PDF, JPG or PNG up to 10 MB. Files are not read automatically: no text extraction is connected.|10 MB வரை PDF, JPG அல்லது PNG. கோப்புகள் தானாகப் படிக்கப்படுவதில்லை: எழுத்துப் பிரித்தெடுப்பு இணைக்கப்படவில்லை.
No document has been uploaded.|எந்த ஆவணமும் பதிவேற்றப்படவில்லை.
No document file has been uploaded.|எந்த ஆவணக் கோப்பும் பதிவேற்றப்படவில்லை.
Uploading files needs the .NET version with sign-in. This version stores no files.|கோப்புப் பதிவேற்றத்திற்கு உள்நுழைவுள்ள .NET பதிப்பு தேவை. இந்தப் பதிப்பு கோப்புகளைச் சேமிப்பதில்லை.
Uploaded|பதிவேற்றப்பட்டது
New version uploaded|புதிய பதிப்பு பதிவேற்றப்பட்டது
Downloaded|பதிவிறக்கப்பட்டது
Rejected|நிராகரிக்கப்பட்டது
Uploaded by|பதிவேற்றியவர்
The same file is also on|இதே கோப்பு இங்கும் உள்ளது
History|வரலாறு
Download|பதிவிறக்கு
Reject|நிராகரி
New version|புதிய பதிப்பு
File|கோப்பு
Parent document|தாய் ஆவணம்
Revenue record|வருவாய்ப் பதிவு
Approval|அனுமதி
Identity|அடையாளம்
Court|நீதிமன்றம்
Choose a file|கோப்பைத் தேர்ந்தெடுக்கவும்
The file is larger than 10 MB|கோப்பு 10 MB-ஐ விடப் பெரியது
Upload the new version against the latest one|சமீபத்திய பதிப்பின் மீது புதிய பதிப்பைப் பதிவேற்றவும்
Only PDF, JPG and PNG files are accepted|PDF, JPG, PNG கோப்புகள் மட்டுமே ஏற்கப்படும்
This file is already uploaded for this property|இந்தக் கோப்பு இச்சொத்திற்கு ஏற்கனவே பதிவேற்றப்பட்டுள்ளது
Document not found|ஆவணம் கிடைக்கவில்லை
The stored file is missing|சேமித்த கோப்பு காணவில்லை
The stored file has changed since it was uploaded|பதிவேற்றிய பின் சேமித்த கோப்பு மாற்றப்பட்டுள்ளது
Someone other than the person who uploaded it must check it|பதிவேற்றியவரைத் தவிர வேறொருவர் சரிபார்க்க வேண்டும்
This document has already been decided|இந்த ஆவணத்தில் ஏற்கனவே முடிவெடுக்கப்பட்டது
Everything below this line is sample data, not your records.|இந்தக் கோட்டுக்குக் கீழுள்ளவை மாதிரித் தரவுகள்; உங்கள் பதிவுகள் அல்ல.
Back to the website|இணையதளத்திற்குத் திரும்பு
Demo requests|செயல்விளக்கக் கோரிக்கைகள்
Received|பெறப்பட்டது
Contact|தொடர்பு
Interested in|ஆர்வம்
Message|செய்தி
Mark handled|கையாளப்பட்டது எனக் குறி
Handled|கையாளப்பட்டது
New|புதியது
Requests from the website form. No email is sent when one arrives.|இணையதளப் படிவக் கோரிக்கைகள். புதிய கோரிக்கை வரும்போது மின்னஞ்சல் அனுப்பப்படாது.
Encumbrance register|வில்லங்கப் பதிவேடு
Court case register|நீதிமன்ற வழக்குப் பதிவேடு
Approval register|அனுமதிப் பதிவேடு
＋ Add record|＋ பதிவு சேர்
Entered by your team from documents. No registry or court is searched automatically.|உங்கள் குழு ஆவணங்களிலிருந்து பதிவிடுவது. பதிவு அலுவலகமோ நீதிமன்றமோ தானாகத் தேடப்படுவதில்லை.
Nothing has been recorded. This does not mean there is nothing to find.|எதுவும் பதிவாகவில்லை. இதனால் எதுவும் இல்லை என்று பொருளல்ல.
What was found|கண்டறிந்தது
Reference number|குறிப்பு எண்
Searched from|தேடிய தொடக்கத் தேதி
Searched up to|தேடிய இறுதித் தேதி
Valid or decided until|செல்லுபடி அல்லது தீர்ப்புத் தேதி
In favour of|யாருக்குச் சாதகமாக
Amount (₹)|தொகை (₹)
None yet|இன்னும் இல்லை
A record can be verified only when its supporting document has been uploaded and verified.|ஆதார ஆவணம் பதிவேற்றப்பட்டுச் சரிபார்க்கப்பட்ட பிறகே பதிவைச் சரிபார்க்க முடியும்.
Nothing adverse|பாதகம் எதுவுமில்லை
Search with no encumbrance|வில்லங்கம் இல்லாத் தேடல்
Court attachment|நீதிமன்றப் பற்றுகை
Release or discharge|விடுதலை அல்லது தீர்வு
Other charge|பிற சுமை
Search with no case found|வழக்கு இல்லாத் தேடல்
Civil suit|உரிமையியல் வழக்கு
Criminal complaint|குற்றவியல் புகார்
Acquisition proceeding|நிலம் கையகப்படுத்தல் நடவடிக்கை
Revenue dispute|வருவாய்த் தகராறு
Other proceeding|பிற நடவடிக்கை
Building plan|கட்டட வரைபட அனுமதி
Layout approval|மனைப்பிரிவு அனுமதி
Property tax receipt|சொத்து வரி ரசீது
Other approval|பிற அனுமதி
Choose the type of record|பதிவின் வகையைத் தேர்ந்தெடுக்கவும்
Choose what was found|கண்டறிந்ததைத் தேர்ந்தெடுக்கவும்
Enter the date; it cannot be in the future|தேதியை உள்ளிடவும்; அது எதிர்காலத்தில் இருக்க முடியாது
The period ends before it starts|காலம் தொடங்கும் முன்பே முடிகிறது
Enter the date up to which the records were searched|எந்தத் தேதி வரை தேடப்பட்டது என்பதை உள்ளிடவும்
Name the office, court or authority|அலுவலகம், நீதிமன்றம் அல்லது அமைப்பின் பெயரைத் தரவும்
The amount must be a number|தொகை எண்ணாக இருக்க வேண்டும்
Choose a current document of this property|இச்சொத்தின் நடப்பு ஆவணத்தைத் தேர்ந்தெடுக்கவும்
Record not found|பதிவு கிடைக்கவில்லை
Someone other than the person who recorded it must verify it|பதிவிட்டவரைத் தவிர வேறொருவர் சரிபார்க்க வேண்டும்
This record has already been decided|இப்பதிவில் ஏற்கனவே முடிவெடுக்கப்பட்டது
Link a verified document before verifying this record|சரிபார்க்கும் முன் சரிபார்க்கப்பட்ட ஆவணத்தை இணைக்கவும்
Transaction readiness checklist|பரிவர்த்தனைத் தயார்நிலைப் பட்டியல்
All items recorded|அனைத்தும் பதிவானவை
Items outstanding|நிலுவை உள்ளது
From records in this portal only. It is not a legal opinion or a clearance of title.|இத்தளத்தின் பதிவுகளிலிருந்து மட்டுமே. இது சட்டக் கருத்தோ உரிமைத் தெளிவுச் சான்றோ அல்ல.
Checklist items complete|முடிந்த பட்டியல் உருப்படிகள்
Done|முடிந்தது
Outstanding|நிலுவை
Ownership transfers are recorded|உரிமை மாற்றங்கள் பதிவாகியுள்ளன
Every recorded transfer is verified|பதிவான எல்லா மாற்றங்களும் சரிபார்க்கப்பட்டன
No serious title observation is open|கடுமையான உரிமைக் குறிப்பு நிலுவையில் இல்லை
A document has been uploaded and verified|ஓர் ஆவணம் பதிவேற்றிச் சரிபார்க்கப்பட்டது
A verified encumbrance record covers the last six months|சரிபார்த்த வில்லங்கப் பதிவு கடந்த ஆறு மாதங்களை உள்ளடக்குகிறது
No encumbrance is open|நிலுவை வில்லங்கம் இல்லை
A court record search is verified|நீதிமன்றப் பதிவுத் தேடல் சரிபார்க்கப்பட்டது
No court case is open|நிலுவை வழக்கு இல்லை
Approvals are verified and none is outstanding|அனுமதிகள் சரிபார்க்கப்பட்டன; எதுவும் நிலுவையில் இல்லை
The legal due diligence report is finalized|சட்ட ஆய்வறிக்கை இறுதியானது
The valuation report is finalized|மதிப்பீட்டு அறிக்கை இறுதியானது
Record|பதிவு
Registers and the readiness checklist need the .NET version with sign-in.|பதிவேடுகளுக்கும் தயார்நிலைப் பட்டியலுக்கும் உள்நுழைவுள்ள .NET பதிப்பு தேவை.
Valuations|மதிப்பீடுகள்
Survey results|நில அளவை முடிவுகள்
Survey observations|நில அளவைக் குறிப்புகள்
Nothing has been recorded.|எதுவும் பதிவாகவில்லை.
Basis of value|மதிப்பின் அடிப்படை
Distress sale value|அவசர விற்பனை மதிப்பு
Insurance value|காப்பீட்டு மதிப்பு
Method|முறை
Sales comparison|விற்பனை ஒப்பீடு
Land and building|நிலமும் கட்டடமும்
Cost|செலவு முறை
Income|வருமான முறை
Land area (sq.ft)|நிலப் பரப்பு (ச.அடி)
Land rate (₹ per sq.ft)|நில விலை (ச.அடிக்கு ₹)
Building value (₹)|கட்டட மதிப்பு (₹)
Value concluded (₹)|முடிவான மதிப்பு (₹)
Date of sale|விற்பனைத் தேதி
Area (sq.ft)|பரப்பு (ச.அடி)
Price (₹)|விலை (₹)
Source of the figure|விவரத்தின் ஆதாரம்
Adjustment and reason|சரிசெய்தலும் காரணமும்
Physical measurement|நேரடி அளவீடு
Total station|Total station அளவீடு
GPS|GPS
Revenue sketch check|வருவாய் வரைபடச் சரிபார்ப்பு
Survey date|அளவைத் தேதி
Measured extent (sq.ft)|அளந்த பரப்பு (ச.அடி)
North boundary observed|வடக்கு எல்லை
South boundary observed|தெற்கு எல்லை
East boundary observed|கிழக்கு எல்லை
West boundary observed|மேற்கு எல்லை
Encroachment|ஆக்கிரமிப்பு
None seen|காணப்படவில்லை
Possible|இருக்கலாம்
Confirmed|உறுதி
Latitude|அட்சரேகை
Longitude|தீர்க்கரேகை
Complete the required fields|தேவையான விவரங்களை நிரப்பவும்
Enter a number|எண்ணை உள்ளிடவும்
Enter a number above zero|பூஜ்ஜியத்திற்கு மேற்பட்ட எண்ணை உள்ளிடவும்
Valuation and survey records need the .NET version with sign-in.|மதிப்பீடு, நில அளவைப் பதிவுகளுக்கு உள்நுழைவுள்ள .NET பதிப்பு தேவை.
In the document|ஆவணத்தில்
Include|சேர்
Automatic: when details are entered|தானாக: விவரம் உள்ளிட்டால் சேர்
Always include|எப்போதும் சேர்
Leave out|விட்டுவிடு
Left out|விடப்பட்டது
Left out of the document|ஆவணத்தில் சேர்க்கப்படாதவை
Not mentioned because blank|விவரம் இல்லாததால் குறிப்பிடப்படாதவை
Text reading (OCR) is not set up yet|உரை வாசிப்பு (OCR) இன்னும் அமைக்கப்படவில்லை
The text could not be read|உரையை வாசிக்க முடியவில்லை
Read text|உரையை வாசி
Text read|உரை வாசிக்கப்பட்டது
Read by software. Check every value against the document; nothing here has been recorded.|மென்பொருள் வாசித்தது. ஒவ்வொரு விவரத்தையும் ஆவணத்துடன் சரிபார்க்கவும்; இங்குள்ள எதுவும் பதிவாகவில்லை.
Confidence|நம்பகத்தன்மை
Page|பக்கம்
PDF, JPG or PNG up to 10 MB.|PDF, JPG அல்லது PNG, 10 MB வரை.
Enter manually|நேரடியாக உள்ளிடு
From scanned copy|ஸ்கேன் நகலிலிருந்து
Register Patta|பட்டாவைப் பதிவு செய்க
How to enter|உள்ளிடும் முறை
Scanned copy (PDF, JPG or PNG)|ஸ்கேன் நகல் (PDF, JPG அல்லது PNG)
Reading the copy is not connected yet. Type the values while looking at it.|நகலைப் படிக்கும் வசதி இன்னும் இணைக்கப்படவில்லை. நகலைப் பார்த்து மதிப்புகளை உள்ளிடவும்.
From TN Patta page|தமிழ்நாடு பட்டா பக்கத்திலிருந்து
Nothing is saved or sent yet. Filled values stay on this screen.|இன்னும் எதுவும் சேமிக்கப்படவோ அனுப்பப்படவோ இல்லை. நிரப்பிய மதிப்புகள் இந்தத் திரையில் மட்டுமே இருக்கும்.
and view your Patta with your mobile number and OTP.|சென்று, உங்கள் கைப்பேசி எண், OTP மூலம் பட்டாவைப் பாருங்கள்.
On the page that shows the Patta, press Ctrl+A and then Ctrl+C.|பட்டா தெரியும் பக்கத்தில் Ctrl+A, பிறகு Ctrl+C அழுத்தவும்.
Click in the box below and press Ctrl+V. The details fill in by themselves.|கீழே உள்ள பெட்டியில் சொடுக்கி Ctrl+V அழுத்தவும். விவரங்கள் தானாக நிரம்பும்.
Copied Patta page|நகலெடுத்த பட்டா பக்கம்
This does not look like the Patta page. Copy the whole page and paste it again.|இது பட்டா பக்கம் போல் இல்லை. முழுப் பக்கத்தையும் நகலெடுத்து மீண்டும் ஒட்டவும்.
Filled from your Patta page. Check each value.|உங்கள் பட்டா பக்கத்திலிருந்து நிரப்பப்பட்டது. ஒவ்வொரு மதிப்பையும் சரிபார்க்கவும்.
Only part of the page was read. Fill the empty boxes yourself.|பக்கத்தின் ஒரு பகுதி மட்டுமே படிக்கப்பட்டது. காலியான பெட்டிகளை நீங்களே நிரப்பவும்.
Signed by|கையொப்பமிட்டவர்
Signed on|கையொப்பமிட்ட நாள்
Relative's name|உறவினர் பெயர்
Wife of|மனைவி
Husband of|கணவர்
Son of|மகன்
Daughter of|மகள்
Father of|தந்தை
Mother of|தாய்
Guardian of|காப்பாளர்
Tax (rupees)|தீர்வை (ரூபாய்)
＋ Add owner|＋ உரிமையாளரைச் சேர்
Upload EC (PDF)|வில்லங்கச் சான்றைப் பதிவேற்று (PDF)
Reading the certificate…|சான்று படிக்கப்படுகிறது…
Use the PDF downloaded from TNREGINET. It is read to fill this form and is not kept.|TNREGINET-லிருந்து பதிவிறக்கிய PDF-ஐப் பயன்படுத்தவும். இப்படிவத்தை நிரப்ப மட்டுமே படிக்கப்படும்; சேமிக்கப்படாது.
Entries read|படித்த பதிவுகள்
Find your entry|உங்கள் பதிவைத் தேடுங்கள்
Document number, plot or name|ஆவண எண், மனை எண் அல்லது பெயர்
Entry|பதிவு
Choose your entry|உங்கள் பதிவைத் தேர்ந்தெடுக்கவும்
Plot|மனை
Fields filled. Check each one before saving. The PIN code is not in the EC.|புலங்கள் நிரப்பப்பட்டன. சேமிக்கும் முன் ஒவ்வொன்றையும் சரிபார்க்கவும். அஞ்சல் குறியீடு வில்லங்கச் சான்றில் இல்லை.
Choose the PDF downloaded from TNREGINET|TNREGINET-லிருந்து பதிவிறக்கிய PDF-ஐத் தேர்ந்தெடுக்கவும்
No entries could be read. Use the certificate PDF as downloaded, not a scan or photo.|பதிவுகள் எதையும் படிக்க முடியவில்லை. ஸ்கேன் அல்லது புகைப்படம் அல்லாமல், பதிவிறக்கிய PDF சான்றையே பயன்படுத்தவும்.
The file is larger than 5 MB|கோப்பு 5 MB-ஐ விடப் பெரியது
Projects|திட்டங்கள்
Project|திட்டம்
Property work managed as one job: team, workflow and history.|சொத்துப் பணிகளை ஒரே வேலையாக நிர்வகிக்கவும்: குழு, பணிப்பாய்வு, வரலாறு.
New project|புதிய திட்டம்
My work|என் பணிகள்
Step|படி
Due date|முடிக்க வேண்டிய நாள்
To do|செய்ய வேண்டியது
Do|செய்க
Nothing is waiting for you.|உங்களுக்காக எதுவும் காத்திருக்கவில்லை.
All projects|அனைத்துத் திட்டங்கள்
Client|வாடிக்கையாளர்
Current step|தற்போதைய படி
Steps approved|ஒப்புதல் பெற்ற படிகள்
Project name|திட்டப் பெயர்
Project manager|திட்ட மேலாளர்
Properties in this project|இத்திட்டத்தில் உள்ள சொத்துகள்
Create project|திட்டத்தை உருவாக்கு
Project created.|திட்டம் உருவாக்கப்பட்டது.
Acting as (preview, no sign-in)|யாராகச் செயல்படுகிறீர் (முன்னோட்டம், உள்நுழைவு இல்லை)
Choose a person|ஒருவரைத் தேர்ந்தெடுக்கவும்
Assign|ஒதுக்கு
Start|தொடங்கு
Submit|சமர்ப்பி
Return|திருப்பி அனுப்பு
Put on hold|நிறுத்தி வை
Resume|தொடர்
Not assigned|ஒதுக்கப்படவில்லை
Waits for the earlier steps|முந்தைய படிகளுக்காகக் காத்திருக்கிறது
The result is not open to your role on this project.|இத்திட்டத்தில் உங்கள் பங்குக்கு இந்த முடிவைப் பார்க்க அனுமதி இல்லை.
Add a team member with this role first.|முதலில் இந்தப் பங்கில் ஒரு குழு உறுப்பினரைச் சேர்க்கவும்.
Value in rupees|ரூபாயில் மதிப்பு
What was done|என்ன செய்யப்பட்டது
Back to projects|திட்டங்களுக்குத் திரும்பு
Progress|முன்னேற்றம்
steps approved|படிகளுக்கு ஒப்புதல்
Workflow|பணிப்பாய்வு
Team|குழு
Role on this project|இத்திட்டத்தில் பங்கு
Add to team|குழுவில் சேர்
Add a property|சொத்தைச் சேர்
Choose a property|சொத்தைத் தேர்ந்தெடுக்கவும்
Add|சேர்
Submitted|சமர்ப்பிக்கப்பட்டது
Returned|திருப்பி அனுப்பப்பட்டது
On hold|நிறுத்தி வைக்கப்பட்டது
Lead|தொடக்க நிலை
Screening|பரிசீலனை
Pricing|விலை மதிப்பீடு
Field investigation|கள ஆய்வு
Evaluation|மதிப்பாய்வு
Approved for pursuit|தொடர ஒப்புதல் பெற்றது
Negotiation|பேச்சுவார்த்தை
Partially acquired|பகுதியாக வாங்கப்பட்டது
Acquired|வாங்கப்பட்டது
Dropped|கைவிடப்பட்டது
Field worker|களப் பணியாளர்
Property valuer|சொத்து மதிப்பீட்டாளர்
Bank valuer|வங்கி மதிப்பீட்டாளர்
Project participant|திட்டப் பங்கேற்பாளர்
Collect documents|ஆவணங்களைச் சேகரித்தல்
Survey and site visit|நில அளவை மற்றும் கள ஆய்வு
Bank valuation|வங்கி மதிப்பீடு
Owner review and close|உரிமையாளர் பரிசீலனையும் நிறைவும்
Project created|திட்டம் உருவாக்கப்பட்டது
Property added|சொத்து சேர்க்கப்பட்டது
Property removed|சொத்து நீக்கப்பட்டது
Member added|உறுப்பினர் சேர்க்கப்பட்டார்
Member removed|உறுப்பினர் நீக்கப்பட்டார்
Assigned|ஒதுக்கப்பட்டது
Started|தொடங்கப்பட்டது
Resumed|தொடரப்பட்டது
Document added|ஆவணம் சேர்க்கப்பட்டது
Document downloaded|ஆவணம் பதிவிறக்கப்பட்டது
Document withdrawn|ஆவணம் திரும்பப் பெறப்பட்டது
Project not found|திட்டம் கிடைக்கவில்லை
Name the project|திட்டத்திற்குப் பெயரிடவும்
Name the project manager|திட்ட மேலாளரின் பெயரைத் தரவும்
Choose registered properties|பதிவு செய்த சொத்துகளைத் தேர்ந்தெடுக்கவும்
Choose a person who has an account|கணக்கு உள்ள ஒருவரைத் தேர்ந்தெடுக்கவும்
Only the project manager can do this|திட்ட மேலாளர் மட்டுமே இதைச் செய்ய முடியும்
This property is already in the project|இந்தச் சொத்து ஏற்கனவே திட்டத்தில் உள்ளது
This person does not have that role|இவருக்கு அந்தப் பங்கு இல்லை
A project needs a manager|திட்டத்திற்கு ஒரு மேலாளர் தேவை
Give their open steps to someone else first|முதலில் அவரது நிலுவைப் படிகளை வேறொருவருக்கு ஒதுக்கவும்
This person already has that role|இவருக்கு ஏற்கனவே அந்தப் பங்கு உள்ளது
This cannot be done now|இதை இப்போது செய்ய முடியாது
Choose a team member with the right role|சரியான பங்கு உள்ள குழு உறுப்பினரைத் தேர்ந்தெடுக்கவும்
Enter a real due date|சரியான நாளை உள்ளிடவும்
Write what was done|என்ன செய்யப்பட்டது என எழுதவும்
Enter the value in rupees|ரூபாயில் மதிப்பை உள்ளிடவும்
Someone else changed this step. Reload and try again.|வேறொருவர் இப்படியை மாற்றியுள்ளார். மீண்டும் ஏற்றி முயற்சிக்கவும்.
Choose the step|படியைத் தேர்ந்தெடுக்கவும்
Your role on this project does not allow this|இத்திட்டத்தில் உங்கள் பங்கு இதை அனுமதிக்கவில்லை
Other worker|பிற பணியாளர்
Edit step|படியைத் திருத்து
Remove step|படியை நீக்கு
Step name|படியின் பெயர்
Who can do this step|இப்படியை யார் செய்யலாம்
This step records a value in rupees|இப்படி ரூபாயில் ஒரு மதிப்பைப் பதிவு செய்கிறது
Its documents are open to the whole team|இதன் ஆவணங்களை முழுக் குழுவும் பார்க்கலாம்
Save step|படியைச் சேமி
Cancel|ரத்து செய்
Add step|படியைச் சேர்
Workflow steps|பணிப்பாய்வுப் படிகள்
Standard steps (can be changed later)|வழக்கமான படிகள் (பின்னர் மாற்றலாம்)
Same as|இதைப் போலவே
Step added|படி சேர்க்கப்பட்டது
Step changed|படி மாற்றப்பட்டது
Step removed|படி நீக்கப்பட்டது
Work has begun on this step, so it cannot be changed|இப்படியில் பணி தொடங்கிவிட்டதால் மாற்ற முடியாது
A project needs at least one step|திட்டத்திற்குக் குறைந்தது ஒரு படி தேவை
A project can have 30 steps|ஒரு திட்டத்தில் 30 படிகள் வரை இருக்கலாம்
Name the step|படிக்குப் பெயரிடவும்
Choose who can do this step|இப்படியை யார் செய்யலாம் எனத் தேர்ந்தெடுக்கவும்
Enter a stage from 1 to 20|1 முதல் 20 வரையான கட்ட எண்ணை உள்ளிடவும்
Choose a project to copy the steps from|படிகளை நகலெடுக்க ஒரு திட்டத்தைத் தேர்ந்தெடுக்கவும்
Open projects|திட்டங்களைத் திற
Not in a project|எந்தத் திட்டத்திலும் இல்லை
Properties and the work on them: team, workflow and history.|சொத்துகளும் அவற்றின் பணிகளும்: குழு, பணிப்பாய்வு, வரலாறு.
Land rate per sq.ft (₹)|ஒரு ச.அடி மனை விலை (₹)
Guideline value per sq.ft (₹)|ஒரு ச.அடி வழிகாட்டி மதிப்பு (₹)
Building area (sq.ft)|கட்டடப் பரப்பு (ச.அடி)
Building rate per sq.ft (₹)|ஒரு ச.அடி கட்டட விலை (₹)
Depreciation (%)|தேய்மானம் (%)
Forced sale value (% of market)|கட்டாய விற்பனை மதிப்பு (சந்தை மதிப்பில் %)
Inspected on|ஆய்வு செய்த நாள்
North boundary|வடக்கு எல்லை
South boundary|தெற்கு எல்லை
East boundary|கிழக்கு எல்லை
West boundary|மேற்கு எல்லை
Overdue by days|தாமதமான நாட்கள்
Valuation report|மதிப்பீட்டு அறிக்கை
Open map|வரைபடத்தைத் திற
Add my location|என் இருப்பிடத்தைச் சேர்
The location could not be read.|இருப்பிடத்தைப் படிக்க முடியவில்லை.
Optional, for a site visit.|விரும்பினால், கள ஆய்வுக்கு.
Loans and charges|கடன்களும் அடமானங்களும்
Released|விடுவிக்கப்பட்டது
Release date|விடுவித்த நாள்
No loan is recorded here. This does not show that there is none.|இங்கு கடன் எதுவும் பதிவாகவில்லை. இதனால் கடன் இல்லை என்று பொருளாகாது.
Lender|கடன் வழங்குபவர்
Loan amount (₹)|கடன் தொகை (₹)
Loan date|கடன் நாள்
Record loan|கடனைப் பதிவு செய்
Back to the project|திட்டத்திற்குத் திரும்பு
Print or save as PDF|அச்சிடு அல்லது PDF ஆகச் சேமி
Draft: not yet approved.|வரைவு: இன்னும் ஒப்புதல் பெறவில்லை.
Building value|கட்டட மதிப்பு
Guideline value of land|மனையின் வழிகாட்டி மதிப்பு
Forced sale value|கட்டாய விற்பனை மதிப்பு
Remarks|குறிப்புரை
Prepared by|தயாரித்தவர்
Areas, rates and boundaries are as entered by the valuer. LandIntel works out the totals and does not certify the value.|பரப்பு, விலை, எல்லைகள் மதிப்பீட்டாளர் உள்ளிட்டவை. LandIntel கூட்டுத்தொகையை மட்டும் கணக்கிடுகிறது; மதிப்புக்குச் சான்றளிக்கவில்லை.
Signature|கையொப்பம்
Enter areas, rates and percentages as numbers|பரப்பு, விலை, சதவீதங்களை எண்களாக உள்ளிடவும்
Enter the land area or the building area|மனைப் பரப்பு அல்லது கட்டடப் பரப்பை உள்ளிடவும்
Enter a rate for each area|ஒவ்வொரு பரப்புக்கும் விலையை உள்ளிடவும்
A percentage cannot be more than 100|சதவீதம் 100-ஐ மீறக்கூடாது
Enter the inspection date; it cannot be in the future|ஆய்வு நாளை உள்ளிடவும்; எதிர்கால நாளாக இருக்கக்கூடாது
Loan not found|கடன் கிடைக்கவில்லை
This loan is already released|இக்கடன் ஏற்கனவே விடுவிக்கப்பட்டது
Enter the release date|விடுவித்த நாளை உள்ளிடவும்
Choose a property of this project|இத்திட்டத்தின் சொத்து ஒன்றைத் தேர்ந்தெடுக்கவும்
Name the lender|கடன் வழங்குபவரின் பெயரைத் தரவும்
Enter the loan amount|கடன் தொகையை உள்ளிடவும்
Enter the loan date; it cannot be in the future|கடன் நாளை உள்ளிடவும்; எதிர்கால நாளாக இருக்கக்கூடாது
Loan recorded|கடன் பதிவு செய்யப்பட்டது
Loan released|கடன் விடுவிக்கப்பட்டது
Records on file|பதிவில் உள்ளவை
Not yet completed|இன்னும் முடிக்கப்படாதவை
Sample figures|மாதிரி எண்கள்
Also found in:|இவற்றிலும் உள்ளது:
Show properties of|சொத்துகளைக் காட்டு:
Property added to the project.|சொத்து திட்டத்தில் சேர்க்கப்பட்டது.
Preview as (there is no sign-in here)|இவராகப் பார் (இங்கு உள்நுழைவு இல்லை)
Only an administrator can create a project|நிர்வாகி மட்டுமே திட்டத்தை உருவாக்க முடியும்
Only an administrator appoints or removes a project manager|நிர்வாகி மட்டுமே திட்ட மேலாளரை நியமிக்கவோ நீக்கவோ முடியும்
One person cannot be both the property valuer and the bank valuer|ஒருவரே சொத்து மதிப்பீட்டாளராகவும் வங்கி மதிப்பீட்டாளராகவும் இருக்க முடியாது
Read a scanned document with AI|ஸ்கேன் செய்த ஆவணத்தை AI மூலம் படிக்கவும்
I agree to send this file to an outside AI service (Anthropic) to be read, and I have permission to share it.|இந்தக் கோப்பைப் படிப்பதற்காக வெளி AI சேவைக்கு (Anthropic) அனுப்ப ஒப்புக்கொள்கிறேன்; அதைப் பகிர எனக்கு அனுமதி உண்டு.
⇪ Upload scan (PDF or photo)|⇪ ஸ்கேன் பதிவேற்றம் (PDF அல்லது படம்)
Reading the document…|ஆவணம் படிக்கப்படுகிறது…
Fields filled by AI. It can be wrong: check every one against the document before saving.|AI புலங்களை நிரப்பியது. தவறு இருக்கலாம்: சேமிக்கும் முன் ஒவ்வொன்றையும் ஆவணத்துடன் சரிபார்க்கவும்.
No property details were found in this document.|இந்த ஆவணத்தில் சொத்து விவரங்கள் எதுவும் கிடைக்கவில்லை.
Check these:|இவற்றைச் சரிபார்க்கவும்:
Text read from the document|ஆவணத்திலிருந்து படிக்கப்பட்ட உரை
AI reading is not set up. An API key is needed.|AI வாசிப்பு அமைக்கப்படவில்லை. API சாவி தேவை.
The AI service is busy. Try again in a minute.|AI சேவை பரபரப்பாக உள்ளது. ஒரு நிமிடம் கழித்து முயலவும்.
The document could not be read|ஆவணத்தைப் படிக்க முடியவில்லை
The AI service declined to read this document|AI சேவை இந்த ஆவணத்தைப் படிக்க மறுத்தது
The document is too long to read at once. Send fewer pages.|ஒரே முறையில் படிக்க ஆவணம் மிக நீளமானது. குறைவான பக்கங்களை அனுப்பவும்.
Agree to send the file to the AI service first|முதலில் கோப்பை AI சேவைக்கு அனுப்ப ஒப்புக்கொள்ளவும்
The file is too large: 10 MB for a PDF, 5 MB for a picture|கோப்பு மிகப் பெரியது: PDF 10 MB, படம் 5 MB
This file will be sent to an outside AI service to be read. Continue only if you have permission to share it.|இந்தக் கோப்பு படிப்பதற்காக வெளி AI சேவைக்கு அனுப்பப்படும். பகிர அனுமதி இருந்தால் மட்டுமே தொடரவும்.
Send and read|அனுப்பிப் படிக்கவும்
Open TN Patta site|தமிழ்நாடு பட்டா இணையதளத்தைத் திற
Unit of extent|பரப்பளவு அலகு
Land type|நில வகை
＋ Add survey number|＋ சர்வே எண் சேர்
Preview (not saved)|முன்பார்வை (சேமிக்கப்படவில்லை)
Hectare - Are|ஹெக்டேர் - ஏர்
Square metre|சதுர மீட்டர்
Square foot|சதுர அடி
Cent|சென்ட்
Acre|ஏக்கர்
Wet (Nanjai)|நஞ்சை
Dry (Punjai)|புஞ்சை
Natham|நத்தம்
Owner name|உரிமையாளர் பெயர்
Project type|திட்ட வகை
Steps of the project type (can be changed later)|திட்ட வகையின் படிகள் (பின்னர் மாற்றலாம்)
Applies to|யாருக்கானது
The whole project|முழுத் திட்டம்
Whole project|முழுத் திட்டம்
Every property|ஒவ்வொரு சொத்தும்
General|பொது
Due diligence|உரிய ஆய்வு
Patta and revenue records|பட்டா மற்றும் வருவாய்ப் பதிவுகள்
Loan and mortgage|கடன் மற்றும் அடமானம்
The standard steps, once for the whole project.|முழுத் திட்டத்திற்கும் ஒருமுறை வரும் வழக்கமான படிகள்.
A market value for each property, with an independent bank valuation.|ஒவ்வொரு சொத்துக்கும் சந்தை மதிப்பு, தனியான வங்கி மதிப்பீட்டுடன்.
Legal and title checks on each property before a purchase.|வாங்கும் முன் ஒவ்வொரு சொத்தின் சட்ட மற்றும் உரிமை ஆய்வு.
Getting or correcting the patta of each property.|ஒவ்வொரு சொத்தின் பட்டாவைப் பெறுதல் அல்லது திருத்துதல்.
Checks and charge registration for each property offered as security.|பிணையாக வழங்கப்படும் ஒவ்வொரு சொத்துக்கும் சரிபார்ப்பும் அடமானப் பதிவும்.
Check online records and A-register|இணையப் பதிவுகள் மற்றும் ஏ-பதிவேட்டைச் சரிபார்த்தல்
File the patta application|பட்டா விண்ணப்பத்தைத் தாக்கல் செய்தல்
Follow up the field inspection|களஆய்வைத் தொடர்தல்
Patta received and close|பட்டா பெறப்பட்டு முடித்தல்
EC and title chain review|வில்லங்கச் சான்றும் உரிமைத் தொடரும் ஆய்வு
Charge registration|அடமானப் பதிவு
Release and close|விடுவித்து முடித்தல்
Work has begun on this property, so it cannot be removed|இந்தச் சொத்தில் பணி தொடங்கிவிட்டதால் அதை நீக்க முடியாது
Choose a property of this project|இந்தத் திட்டத்தின் சொத்தைத் தேர்ந்தெடுக்கவும்
This project has no properties yet|இந்தத் திட்டத்தில் இன்னும் சொத்துகள் இல்லை
A project can have 99 steps|ஒரு திட்டத்தில் 99 படிகள் வரை இருக்கலாம்
Choose a project type|திட்ட வகையைத் தேர்ந்தெடுக்கவும்
Project types|திட்ட வகைகள்
Pre-defined types are fixed. Make a custom type from nothing or from any type, and change its steps. A step can be for each property or the whole project, and can be limited to some kinds of property.|ஒரு திட்டம் தொடங்கும் படிகள். ஒரு படி ஒவ்வொரு சொத்துக்கும் அல்லது முழுத் திட்டத்திற்கும் இருக்கலாம்; சில வகைச் சொத்துகளுக்கு மட்டும் வரையறுக்கவும் முடியும்.
Name of the project type|திட்ட வகையின் பெயர்
Save project type|திட்ட வகையைச் சேமி
Project type saved.|திட்ட வகை சேமிக்கப்பட்டது.
Project type removed.|திட்ட வகை நீக்கப்பட்டது.
projects|திட்டங்கள்
Only for|இவற்றுக்கு மட்டும்
Each property|ஒவ்வொரு சொத்தும்
Only for these kinds of property (none chosen: all)|இந்த வகைச் சொத்துகளுக்கு மட்டும் (எதுவும் தேர்ந்தெடுக்காவிட்டால்: அனைத்தும்)
Projects already made keep the steps they have. A change applies to projects made afterwards.|ஏற்கெனவே உருவாக்கிய திட்டங்கள் தங்களிடம் உள்ள படிகளையே வைத்திருக்கும். மாற்றம் பின்னர் உருவாக்கும் திட்டங்களுக்கே பொருந்தும்.
Name the project type|திட்ட வகைக்குப் பெயரிடுங்கள்
A project type needs at least one step|ஒரு திட்ட வகைக்குக் குறைந்தது ஒரு படி வேண்டும்
A project type can have 30 steps|ஒரு திட்ட வகையில் 30 படிகள் வரை இருக்கலாம்
Name every step|ஒவ்வொரு படிக்கும் பெயரிடுங்கள்
Choose who can do each step|ஒவ்வொரு படியையும் யார் செய்யலாம் என்பதைத் தேர்ந்தெடுங்கள்
Only an administrator can do this|இதை நிர்வாகி மட்டுமே செய்யலாம்
Projects use this type, so it cannot be removed|திட்டங்கள் இந்த வகையைப் பயன்படுத்துவதால் இதை நீக்க முடியாது
Project type not found|திட்ட வகை கிடைக்கவில்லை
＋ New custom type|＋ புதிய தனிப்பயன் வகை
New custom type|புதிய தனிப்பயன் வகை
Pre-defined|முன்வரையறுத்தது
Custom|தனிப்பயன்
Based on|அடிப்படை
Make a custom type from this|இதிலிருந்து தனிப்பயன் வகையை உருவாக்கு
Start from|இதிலிருந்து தொடங்கு
Nothing: a blank type|எதுவுமில்லை: வெற்று வகை
The steps below are copied from the type you started from. Changing them does not change that type.|கீழுள்ள படிகள் நீங்கள் தொடங்கிய வகையிலிருந்து நகலெடுக்கப்பட்டவை. அவற்றை மாற்றினாலும் அந்த வகை மாறாது.
A pre-defined type cannot be changed. Make a custom type based on it|முன்வரையறுத்த வகையை மாற்ற முடியாது. அதன் அடிப்படையில் தனிப்பயன் வகையை உருவாக்குங்கள்
A pre-defined type cannot be removed|முன்வரையறுத்த வகையை நீக்க முடியாது
Choose a type to base this on|இதற்கு அடிப்படையாகும் வகையைத் தேர்ந்தெடுக்கவும்
Another type is based on this one, so it cannot be removed|மற்றொரு வகை இதை அடிப்படையாகக் கொண்டுள்ளதால் இதை நீக்க முடியாது
Nobody on this project has the role for this step yet:|இந்தப் படிக்கான பங்கில் இந்தத் திட்டத்தில் இன்னும் யாரும் இல்லை:
This list shows only the project's team members with that role, not all users.|இந்தப் பட்டியலில் அந்தப் பங்கு உள்ள திட்டக் குழு உறுப்பினர்கள் மட்டுமே தெரிவர்; எல்லா பயனர்களும் அல்ல.
Open Team on this page and enter the person's name.|இந்தப் பக்கத்தில் குழுவைத் திறந்து நபரின் பெயரை உள்ளிடவும்.
Choose the role of this step, then press Add to team.|இந்தப் படியின் பங்கைத் தேர்ந்தெடுத்து குழுவில் சேர் என்பதை அழுத்தவும்.
Come back here: the person appears in this list.|இங்கே திரும்பி வாருங்கள்: அந்த நபர் இந்தப் பட்டியலில் தோன்றுவார்.
Add a team member as|குழு உறுப்பினராகச் சேர்:
Ask the project manager to add a team member with this role.|இந்தப் பங்கில் குழு உறுப்பினரைச் சேர்க்கும்படி திட்ட மேலாளரிடம் கேளுங்கள்.
Organization|நிறுவனம்
＋ New organization|＋ புதிய நிறுவனம்
Name of the new organization|புதிய நிறுவனத்தின் பெயர்
Name the organization|நிறுவனத்திற்குப் பெயரிடவும்
Organization not found|நிறுவனம் கிடைக்கவில்லை
Demo organization|டெமோ நிறுவனம்
Open in project →|திட்டத்தில் திற →
Open in|இதில் திற
Property record|சொத்துப் பதிவு
My projects|எனது திட்டங்கள்
Start date|தொடக்க தேதி
Enter a real start date|சரியான தொடக்க தேதியை உள்ளிடவும்
Enter the due date as well as the start date|தொடக்க தேதியுடன் முடிவு தேதியையும் உள்ளிடவும்
The start date is after the due date|தொடக்க தேதி முடிவு தேதிக்குப் பிறகு உள்ளது
Organization administrator|நிறுவன நிர்வாகி
Platform administrator|தளம் நிர்வாகி
Only the platform administrator can add an organization|தள நிர்வாகி மட்டுமே நிறுவனத்தைச் சேர்க்க முடியும்
Skills and certificates|திறன்களும் சான்றிதழ்களும்
Skills, certificates and special features of the people on projects. A step can need some of them, and then only people who hold them can be assigned.|திட்டங்களில் உள்ளவர்களின் திறன்கள், சான்றிதழ்கள், சிறப்பு அம்சங்கள். ஒரு படிக்கு அவை தேவைப்படலாம்; அப்போது அவை உள்ளவர்களை மட்டுமே நியமிக்கலாம்.
What can be recorded|பதிவு செய்யக்கூடியவை
People|நபர்கள்
Nothing is defined yet.|இன்னும் எதுவும் வரையறுக்கப்படவில்லை.
Nothing recorded.|எதுவும் பதிவாகவில்லை.
It is in use|இது பயன்பாட்டில் உள்ளது
Kind|வகை
Recorded as|பதிவு முறை
It expires, so an expiry date is needed|இது காலாவதியாகும்; காலாவதி தேதி தேவை
Skill or certificate|திறன் அல்லது சான்றிதழ்
Choose|தேர்ந்தெடு
Valid from|செல்லுபடி தொடக்கம்
Valid until|செல்லுபடி முடிவு
Reference (certificate number, issuer)|குறிப்பு (சான்றிதழ் எண், வழங்கியவர்)
Expired|காலாவதியானது
skill|திறன்
certification|சான்றிதழ்
feature|சிறப்பு அம்சம்
flag|ஆம்/இல்லை
number|எண்
text|உரை
date|தேதி
choice|தேர்வு
expires|காலாவதியாகும்
from|முதல்
until|வரை
is not offered: missing|வழங்கப்படவில்லை: இல்லாதவை
Choose a skill or certificate that is defined|வரையறுக்கப்பட்ட திறன் அல்லது சான்றிதழைத் தேர்ந்தெடுக்கவும்
People hold this, so it cannot be removed|நபர்களிடம் இது உள்ளதால் நீக்க முடியாது
A project type or project needs this, so it cannot be removed|திட்ட வகை அல்லது திட்டத்திற்கு இது தேவைப்படுவதால் நீக்க முடியாது
Lowest level|குறைந்தபட்ச நிலை
Any level|எந்த நிலையும்
at least|குறைந்தது
must hold|வைத்திருக்க வேண்டியவை
Must hold|வைத்திருக்க வேண்டியவை
Met by|பூர்த்தி செய்பவை
Choices from lowest to highest, separated by commas|தேர்வுகள், குறைந்ததிலிருந்து உயர்ந்தது வரை, காற்புள்ளியால் பிரிக்கவும்
A skill can be asked only of a role of its step|படியின் பங்குகளுக்கு மட்டுமே திறன் கேட்கலாம்
Choose a lowest level that this skill has|இந்தத் திறனில் உள்ள குறைந்தபட்ச நிலையைத் தேர்ந்தெடுக்கவும்
List each skill once for a role|ஒரு பங்கிற்கு ஒவ்வொரு திறனையும் ஒரு முறை மட்டும் சேர்க்கவும்
A role can need five skills|ஒரு பங்கிற்கு ஐந்து திறன்கள் வரை கேட்கலாம்
This is in use, so how it is recorded cannot change|இது பயன்பாட்டில் உள்ளதால் பதிவு முறையை மாற்ற முடியாது
Choices in use cannot be removed or put in another order|பயன்பாட்டில் உள்ள தேர்வுகளை நீக்கவோ வரிசை மாற்றவோ முடியாது
Some people hold this without an expiry date|சிலர் காலாவதி தேதி இல்லாமல் இதை வைத்துள்ளனர்
A step relies on this, so it cannot be removed|ஒரு படி இதைச் சார்ந்துள்ளதால் நீக்க முடியாது
Someone else changed this project. Reload and try again.|வேறொருவர் இந்தத் திட்டத்தை மாற்றியுள்ளார். மீண்டும் ஏற்றி முயலவும்.
Editing this step|இந்தப் படியைத் திருத்துகிறீர்கள்
Editing this type|இந்த வகையைத் திருத்துகிறீர்கள்
New step|புதிய படி
Changes not saved yet|இன்னும் சேமிக்காத மாற்றங்கள்
Nothing is changed yet.|இன்னும் எதுவும் மாற்றப்படவில்லை.
No skills or certificates are defined yet, so none can be asked for here.|திறன்கள் அல்லது சான்றிதழ்கள் இன்னும் வரையறுக்கப்படாததால் இங்கு கேட்க முடியாது.
Define them on the Skills page|திறன்கள் பக்கத்தில் வரையறுக்கவும்
An administrator defines them.|நிர்வாகி அவற்றை வரையறுப்பார்.
When it runs|எப்போது நடக்கும்
One after another (sequential)|ஒன்றன் பின் ஒன்றாக (வரிசை)
At the same time as another step (parallel)|மற்றொரு படியுடன் ஒரே நேரத்தில் (இணை)
First, before all other steps|முதலில், மற்ற எல்லாப் படிகளுக்கும் முன்
First|முதலில்
After|இதற்குப் பிறகு
In parallel with|இதனுடன் ஒரே நேரத்தில்
Unnamed step|பெயரிடாத படி
Parallel|இணை
steps at the same time|படிகள் ஒரே நேரத்தில்
Choose when the step runs|படி எப்போது நடக்கும் என்பதைத் தேர்ந்தெடுக்கவும்
People and skills|நபர்களும் திறன்களும்
Who works on projects, what they can do, their certificates and their experience. Steps of a project can ask for these, and then only people who have them can be assigned.|திட்டங்களில் யார் பணிபுரிகிறார்கள், அவர்களின் திறன்கள், சான்றிதழ்கள், அனுபவம். ஒரு படி இவற்றைக் கேட்கலாம்; அப்போது அவை உள்ளவர்களை மட்டுமே நியமிக்கலாம்.
Skills|திறன்கள்
Certificates|சான்றிதழ்கள்
Experience|அனுபவம்
Special features|சிறப்பு அம்சங்கள்
Not valid yet|இன்னும் செல்லுபடியாகவில்லை
Ends soon|விரைவில் முடிகிறது
What|எது
Level|நிலை
Number|எண்
Account|கணக்கு
No account|கணக்கு இல்லை
Roles on projects|திட்டங்களில் பங்குகள்
Not on any project. Add them under Team on a project page.|எந்தத் திட்டத்திலும் இல்லை. திட்டப் பக்கத்தில் குழுவில் சேர்க்கவும்.
＋ Add|＋ சேர்
Renew|புதுப்பி
Renewing|புதுப்பித்தல்
Adding for|இவருக்குச் சேர்த்தல்
Nothing of this kind is in the catalogue yet.|இந்த வகையில் பட்டியலில் இன்னும் எதுவும் இல்லை.
Open the catalogue|பட்டியலைத் திற
Work done here (approved steps)|இங்கு செய்த பணி (ஒப்புதல் பெற்ற படிகள்)
Yes or no|ஆம் அல்லது இல்லை
A level from a list|பட்டியலிலிருந்து ஒரு நிலை
A number, such as years|ஆண்டுகள் போன்ற எண்
Text|உரை
A date|ஒரு தேதி
New in the catalogue|பட்டியலில் புதியது
Editing|திருத்துதல்
Catalogue|பட்டியல்
＋ Add to the catalogue|＋ பட்டியலில் சேர்
What can be recorded for a person, and asked of them for a step of a project.|ஒரு நபருக்குப் பதிவு செய்யக்கூடியவை, மற்றும் திட்டப் படிக்குக் கேட்கக்கூடியவை.
Add a starter list for property work|சொத்துப் பணிக்கான தொடக்கப் பட்டியலைச் சேர்
Used|பயன்பாடு
Accounts and passwords|கணக்குகளும் கடவுச்சொற்களும்
All people|எல்லா நபர்களும்
Search by name, role or skill|பெயர், பங்கு அல்லது திறன் மூலம் தேடவும்
Open work|நிலுவைப் பணி
Steps done here|இங்கு முடித்த படிகள்
Nobody found.|யாரும் இல்லை.
A person needs an account first. Add it under Administration.|முதலில் ஒரு கணக்கு தேவை. நிர்வாகத்தில் சேர்க்கவும்.
Name of another person|மற்றொரு நபரின் பெயர்
Choose skill, certification, experience or feature|திறன், சான்றிதழ், அனுபவம் அல்லது அம்சத்தைத் தேர்ந்தெடுக்கவும்
Define them under People and skills|நபர்களும் திறன்களும் பக்கத்தில் வரையறுக்கவும்
Platform|தளம்
Each organization has its own properties, projects, people and settings, and never sees those of another. You see who runs them, not their records.|ஒவ்வொரு நிறுவனத்திற்கும் அதன் சொந்தச் சொத்துகள், திட்டங்கள், நபர்கள், அமைப்புகள் உள்ளன; மற்றொன்றின் விவரங்களைப் பார்க்க முடியாது. யார் நடத்துகிறார்கள் என்பதை மட்டுமே நீங்கள் பார்க்கலாம்.
New organization|புதிய நிறுவனம்
Name of the organization|நிறுவனத்தின் பெயர்
Name of its administrator|அதன் நிர்வாகியின் பெயர்
First password|முதல் கடவுச்சொல்
At least 10 characters, with a capital letter, a small letter and a number. No email is sent: give the password to the person yourself.|குறைந்தது 10 எழுத்துகள், ஒரு பெரிய எழுத்து, ஒரு சிறிய எழுத்து, ஒரு எண். மின்னஞ்சல் அனுப்பப்படாது: கடவுச்சொல்லை நீங்களே கொடுங்கள்.
Organization added.|நிறுவனம் சேர்க்கப்பட்டது.
Switch off|நிறுத்து
Switch on|இயக்கு
Since|முதல்
Administrators|நிர்வாகிகள்
Renaming|பெயர் மாற்றம்
Rename|பெயர் மாற்று
Administrator of|நிர்வாகி
Administrator or password|நிர்வாகி அல்லது கடவுச்சொல்
For an administrator in the list above, the same email address sets a new password.|மேலுள்ள நிர்வாகிக்கு, அதே மின்னஞ்சல் முகவரி புதிய கடவுச்சொல்லை அமைக்கும்.
Everyone of this organization is signed out and cannot sign in. Nothing is deleted. Switch it off?|இந்த நிறுவனத்தின் அனைவரும் வெளியேற்றப்படுவர், உள்நுழைய முடியாது. எதுவும் நீக்கப்படாது. நிறுத்தவா?
Your organization is switched off. Ask the platform administrator.|உங்கள் நிறுவனம் நிறுத்தப்பட்டுள்ளது. தள நிர்வாகியிடம் கேளுங்கள்.
Properties in work|பணியில் உள்ள சொத்துகள்
By the steps of their projects|அவற்றின் திட்டப் படிகளின்படி
Overdue steps|தாமதமான படிகள்
Due date has passed|முடிவு தேதி கடந்தது
Delayed|தாமதம்
Reports made|உருவாக்கிய அறிக்கைகள்
All revisions|எல்லாத் திருத்தங்களும்
Including replaced ones|மாற்றப்பட்டவை உட்பட
Days to finalize|இறுதியாக்க நாட்கள்
Average, from first draft|சராசரி, முதல் வரைவிலிருந்து
In your projects|உங்கள் திட்டங்களில்
Ready to issue|வழங்கத் தயார்
Reports in work|பணியில் உள்ள அறிக்கைகள்
Draft to approved|வரைவு முதல் ஒப்புதல் வரை
Open service requests|திறந்த சேவைக் கோரிக்கைகள்
Completed service requests|முடிந்த சேவைக் கோரிக்கைகள்
Nothing open|திறந்த குறை இல்லை
Nothing has happened yet.|இன்னும் எதுவும் நடக்கவில்லை.
Steps by status|நிலை வாரியாகப் படிகள்
Properties by status|நிலை வாரியாகச் சொத்துகள்
Properties by stage|கட்ட வாரியாகச் சொத்துகள்
Open work by person|நபர் வாரியாகத் திறந்த பணி
Open steps|திறந்த படிகள்
Next due date|அடுத்த முடிவு தேதி
Every step is approved.|எல்லாப் படிகளும் ஒப்புதல் பெற்றன.
days late|நாட்கள் தாமதம்
Nothing is overdue.|தாமதம் எதுவும் இல்லை.
Due in the next 14 days|அடுத்த 14 நாட்களில் முடிவடைபவை
Nothing is due.|முடிவடைபவை எதுவும் இல்லை.
Now|இப்போது
No property is registered yet.|இன்னும் எந்தச் சொத்தும் பதிவாகவில்லை.
No project with steps that you may open yet.|நீங்கள் திறக்கக்கூடிய படிகள் உள்ள திட்டம் இன்னும் இல்லை.
Now being done|இப்போது நடப்பவை
This property is in no project. Add it to one on the project page.|இந்தச் சொத்து எந்தத் திட்டத்திலும் இல்லை. திட்டப் பக்கத்தில் சேர்க்கவும்.
Every step for this property is approved.|இந்தச் சொத்தின் எல்லாப் படிகளும் ஒப்புதல் பெற்றன.
The work is in a project that you are not on.|பணி நீங்கள் இல்லாத ஒரு திட்டத்தில் உள்ளது.
The status follows the steps of the projects. It does not indicate legal clearance.|நிலை திட்டப் படிகளைப் பின்பற்றுகிறது. இது சட்ட அனுமதியைக் குறிக்காது.
Activity log|செயல்பாட்டுப் பதிவு
Newest first|புதியவை முதலில்
Reports made, and how long the work takes. Steps are those of the projects you may open.|உருவாக்கிய அறிக்கைகளும் பணிக்கு எடுக்கும் நேரமும். நீங்கள் திறக்கக்கூடிய திட்டங்களின் படிகள் மட்டும்.
Begun|தொடங்கியது
Time taken by step|படி வாரியாக எடுத்த நேரம்
Average days|சராசரி நாட்கள்
From the first start of a step to its last approval.|படியின் முதல் தொடக்கத்திலிருந்து கடைசி ஒப்புதல் வரை.
Where it stands|தற்போதைய நிலை
documents|ஆவணங்கள்
From records entered in this portal only.|இந்தத் தளத்தில் உள்ளிட்ட பதிவுகளிலிருந்து மட்டும்.
Turnaround days give a new request its due date. Fees are recorded here but not yet charged.|முடிக்கும் நாட்கள் புதிய கோரிக்கைக்கு முடிவு தேதியைத் தரும். கட்டணம் பதிவு மட்டுமே; இன்னும் வசூலிக்கப்படவில்லை.
Project type it starts|இது தொடங்கும் திட்ட வகை
All requests|எல்லாக் கோரிக்கைகளும்
Waiting for a decision|முடிவுக்குக் காத்திருப்பவை
Start a project or decline|திட்டத்தைத் தொடங்கு அல்லது நிராகரி
My open work|என் திறந்த பணி
To do or to approve|செய்ய அல்லது ஒப்புதல் அளிக்க
Due within a week|ஒரு வாரத்திற்குள் முடிவடைபவை
Including today|இன்று உட்பட
To approve|ஒப்புதலுக்கு
Submitted by others|மற்றவர்கள் சமர்ப்பித்தவை
Accepted|ஏற்கப்பட்டது
Declined|நிராகரிக்கப்பட்டது
Decline|நிராகரி
Decline the request|கோரிக்கையை நிராகரி
Request declined.|கோரிக்கை நிராகரிக்கப்பட்டது.
Start project|திட்டத்தைத் தொடங்கு
For the request|கோரிக்கைக்காக
Its status will follow this project.|அதன் நிலை இந்தத் திட்டத்தைப் பின்பற்றும்.
A request becomes a project. From then on its status is that of the project.|கோரிக்கை ஒரு திட்டமாகிறது. அதன் பிறகு அதன் நிலை திட்டத்தின் நிலையே.
The open steps of your projects, by due date.|உங்கள் திட்டங்களின் திறந்த படிகள், முடிவு தேதி வாரியாக.
Everyone in my projects|என் திட்டங்களில் உள்ள அனைவரும்
This week|இந்த வாரம்
Later|பின்னர்
No due date|முடிவு தேதி இல்லை
No open step.|திறந்த படி இல்லை.
With the manager|மேலாளரிடம் உள்ளது
Choose a request that is still open|இன்னும் திறந்துள்ள கோரிக்கையைத் தேர்ந்தெடுக்கவும்
The project must include the property of the request|திட்டத்தில் கோரிக்கையின் சொத்து இருக்க வேண்டும்
This request is no longer open|இந்தக் கோரிக்கை இனி திறந்ததல்ல
Request not found|கோரிக்கை கிடைக்கவில்லை
Reminders|நினைவூட்டல்கள்
more|மேலும்
Waiting for your approval|உங்கள் ஒப்புதலுக்காகக் காத்திருக்கிறது
Returned to you|உங்களிடம் திருப்பி அனுப்பப்பட்டது
The person no longer holds what is needed|இந்த நபரிடம் தேவையான தகுதி இப்போது இல்லை
Due soon|விரைவில் முடிக்க வேண்டியது
Nobody is assigned|யாருக்கும் ஒதுக்கப்படவில்லை
No due date: the person has other work then|கடைசித் தேதி இல்லை: அந்த நாட்களில் இவருக்கு வேறு வேலை உள்ளது
Ready to start|தொடங்கத் தயார்
Assign sets a date or another person.|"ஒதுக்கு" மூலம் தேதியையோ வேறு நபரையோ தேர்வு செய்யலாம்.
Status report|நிலை அறிக்கை
Work done since|இதிலிருந்து முடிந்த வேலை
Written for|யாருக்காக
The client|வாடிக்கையாளர்
The team|குழு
No step was approved in this time.|இந்தக் காலத்தில் எந்தப் படியும் ஒப்புதல் பெறவில்லை.
Decisions needed|தேவையான முடிவுகள்
What is needed|என்ன தேவை
Waiting for approval|ஒப்புதலுக்காகக் காத்திருக்கிறது
Nothing is waiting for a decision.|முடிவுக்காக எதுவும் காத்திருக்கவில்லை.
Due dates are plans. The report shows what was recorded in LandIntel on the day it was printed.|கடைசித் தேதிகள் திட்டமிட்டவை. அச்சிட்ட நாளில் LandIntel-இல் பதிவானதை இந்த அறிக்கை காட்டுகிறது.
Working days|வேலை நாட்கள்
working days|வேலை நாட்கள்
0: no due date is set|0: கடைசித் தேதி அமைக்கப்படாது
set by the app|செயலி அமைத்தது
When a step can begin, its due date is set from its working days. Sundays and the days below are skipped. Dates already set do not move.|ஒரு படி தொடங்கக்கூடியதானவுடன், அதன் வேலை நாட்களிலிருந்து கடைசித் தேதி அமைக்கப்படும். ஞாயிற்றுக்கிழமைகளும் கீழுள்ள நாட்களும் கணக்கில் வராது. ஏற்கெனவே அமைத்த தேதிகள் மாறாது.
every year|ஒவ்வோர் ஆண்டும்
Republic Day|குடியரசு தினம்
Independence Day|சுதந்திர தினம்
Gandhi Jayanti|காந்தி ஜெயந்தி
Day|நாள்
Name of the holiday|விடுமுறையின் பெயர்
Add holiday|விடுமுறையைச் சேர்
Name the holiday|விடுமுறையின் பெயரை எழுதுங்கள்
This day is off already|இந்த நாள் ஏற்கெனவே விடுமுறை
Holiday not found|விடுமுறை கிடைக்கவில்லை
Enter the working days from 0 to 250|வேலை நாட்களை 0 முதல் 250 வரை உள்ளிடுங்கள்
Waiting for this person to start it:|இவர் தொடங்குவதற்காகக் காத்திருக்கிறது:
Waiting for this person to submit it:|இவர் சமர்ப்பிப்பதற்காகக் காத்திருக்கிறது:
Phone|தொலைபேசி
Firm or office|நிறுவனம் அல்லது அலுவலகம்
Can be added to projects|திட்டங்களில் சேர்க்கலாம்
Not active|செயலில் இல்லை
No contact details|தொடர்பு விவரங்கள் இல்லை
Works without an account: the project manager records their work.|கணக்கு இல்லாமல் பணிபுரிகிறார்: இவரது வேலையைத் திட்ட மேலாளர் பதிவு செய்கிறார்.
Someone without an account|கணக்கு இல்லாத ஒருவர்
＋ Someone without an account|＋ கணக்கு இல்லாத ஒருவர்
For an outside advocate or surveyor who will not sign in. People who sign in get an account under Administration.|உள்நுழையாத வெளி வழக்கறிஞர் அல்லது நில அளவையாளருக்கு. உள்நுழைபவர்களுக்கு நிர்வாகம் பகுதியில் கணக்கு உருவாக்கப்படும்.
for|இவருக்காக
has no account. You record their work; another manager approves it.|என்பவருக்குக் கணக்கு இல்லை. அவரது வேலையை நீங்கள் பதிவு செய்கிறீர்கள்; வேறொரு மேலாளர் ஒப்புதல் அளிப்பார்.
The project manager needs an account|திட்ட மேலாளருக்குக் கணக்கு தேவை
Choose a person from the list|பட்டியலிலிருந்து ஒருவரைத் தேர்ந்தெடுங்கள்
Enter a phone number of digits|எண்களால் ஆன தொலைபேசி எண்ணை உள்ளிடுங்கள்
Person not found|நபர் கிடைக்கவில்லை
Waiting outside|அலுவலகத்தில் காத்திருக்கிறது
Waiting for an outside office|வெளி அலுவலகத்திற்காகக் காத்திருக்கிறது
Waiting for the office|அலுவலகத்திற்காகக் காத்திருக்கிறது
The office is late|அலுவலகம் தாமதிக்கிறது
File with an office|அலுவலகத்தில் சமர்ப்பி
Back from the office|அலுவலகத்திலிருந்து திரும்பியது
Filed with an office|அலுவலகத்தில் சமர்ப்பிக்கப்பட்டது
For example: Taluk office, Tambaram|எ.கா.: வட்டாட்சியர் அலுவலகம், தாம்பரம்
Application or reference number|விண்ணப்ப அல்லது குறிப்பு எண்
Filed on|சமர்ப்பித்த நாள்
Answer expected by|பதில் எதிர்பார்க்கப்படும் நாள்
While the office has it, the step is not late on the person, and they are free for other work.|அலுவலகத்தில் இருக்கும்வரை இந்தப் படி அந்த நபரின் தாமதமாகக் கருதப்படாது; அவர் வேறு வேலைக்குக் கிடைப்பார்.
With|இங்கு உள்ளது:
Checklist|சரிபார்ப்புப் பட்டியல்
optional|விருப்பத்தேர்வு
＋ Add an item|＋ ஒரு உருப்படியைச் சேர்
The person ticks these when submitting. A required item must be ticked.|சமர்ப்பிக்கும்போது இவற்றைக் குறிக்க வேண்டும். கட்டாயமானவை குறிக்கப்பட வேண்டும்.
Name the office|அலுவலகத்தின் பெயரை எழுதுங்கள்
Enter the date it was filed; it cannot be in the future|சமர்ப்பித்த தேதியை உள்ளிடுங்கள்; அது எதிர்காலத்தில் இருக்கக்கூடாது
The expected date is before the filing date|எதிர்பார்க்கும் தேதி சமர்ப்பித்த தேதிக்கு முன் உள்ளது
Tick every required item of the checklist first|முதலில் பட்டியலில் உள்ள கட்டாய உருப்படிகள் அனைத்தையும் குறியுங்கள்
Choose items of the checklist|பட்டியலிலிருந்து உருப்படிகளைத் தேர்ந்தெடுங்கள்
A checklist can have 15 items|ஒரு பட்டியலில் 15 உருப்படிகள் இருக்கலாம்
Write each checklist item|ஒவ்வொரு உருப்படியையும் எழுதுங்கள்
List each checklist item once|ஒவ்வொரு உருப்படியையும் ஒருமுறை மட்டும் எழுதுங்கள்
Choose who approves this step|இந்தப் படிக்கு யார் ஒப்புதல் அளிப்பார் எனத் தேர்ந்தெடுங்கள்
Sale deed and the parent documents for 30 years|விற்பனை ஆவணமும் 30 ஆண்டுகளுக்கான மூல ஆவணங்களும்
Encumbrance certificate for 30 years|30 ஆண்டுகளுக்கான வில்லங்கச் சான்றிதழ்
Patta, chitta and adangal extracts|பட்டா, சிட்டா, அடங்கல் நகல்கள்
Identity proof of the owner|உரிமையாளரின் அடையாளச் சான்று
Latest property tax receipt|சமீபத்திய சொத்து வரி ரசீது
Approved plan or layout approval|அங்கீகரிக்கப்பட்ட வரைபடம் அல்லது மனைப்பிரிவு அனுமதி
Every encumbrance entry matches the title chain|ஒவ்வொரு வில்லங்கப் பதிவும் உரிமைச் சங்கிலியுடன் பொருந்துகிறது
No case found against the property or the owner|சொத்தின் மீதோ உரிமையாளர் மீதோ வழக்கு எதுவும் இல்லை
Power of attorney and its registration checked|பொது அதிகாரப் பத்திரமும் அதன் பதிவும் சரிபார்க்கப்பட்டன
Application signed by the owner|உரிமையாளர் கையொப்பமிட்ட விண்ணப்பம்
Copies of the sale deed and the encumbrance certificate attached|விற்பனை ஆவணம், வில்லங்கச் சான்றிதழ் நகல்கள் இணைக்கப்பட்டன
Fee paid and receipt number noted|கட்டணம் செலுத்தி ரசீது எண் குறிக்கப்பட்டது
Memorandum of deposit of title deeds registered|உரிமைப் பத்திர வைப்புக் குறிப்பாணை பதிவு செய்யப்பட்டது
Charge shown in the encumbrance certificate|வில்லங்கச் சான்றிதழில் அடமானம் காட்டப்பட்டுள்ளது
missing|இல்லாதவை
holds what the steps need|படிகளுக்குத் தேவையானவை உள்ளன
A person who misses something can join the team, but is offered only the steps whose needs they hold.|ஏதேனும் இல்லாதவரும் குழுவில் சேரலாம்; ஆனால் தேவையானவை உள்ள படிகள் மட்டுமே அவருக்கு வழங்கப்படும்.
Nobody of the organization is listed yet. Add people under People and skills.|நிறுவனத்தில் இன்னும் யாரும் பட்டியலில் இல்லை. "மக்களும் திறன்களும்" பகுதியில் சேர்க்கவும்.
Would sign in (this preview has no accounts)|உள்நுழைவார் (இந்த முன்னோட்டத்தில் கணக்குகள் இல்லை)
＋ Add a person|＋ ஒருவரைச் சேர்
Read entries into records|பதிவுகளாக உள்ளீடுகளைப் படி
Read the entries|உள்ளீடுகளைப் படி
The entries of an Encumbrance Certificate downloaded from TNREGINET can be read here. Nothing is recorded until you accept an entry.|TNREGINET-இலிருந்து பதிவிறக்கிய வில்லங்கச் சான்றிதழின் உள்ளீடுகளை இங்கே படிக்கலாம். நீங்கள் ஏற்கும் வரை எதுவும் பதிவாகாது.
Read by software. Open the certificate next to this and check each entry. What you accept is recorded as pending verification; a second person verifies it.|மென்பொருள் படித்தது. சான்றிதழைப் பக்கத்தில் திறந்து ஒவ்வொரு உள்ளீட்டையும் சரிபாருங்கள். நீங்கள் ஏற்பது "சரிபார்ப்புக்குக் காத்திருக்கிறது" எனப் பதிவாகும்; வேறொருவர் சரிபார்ப்பார்.
Open the certificate|சான்றிதழைத் திற
Title entry|உரிமைப் பதிவு
Encumbrance record|வில்லங்கப் பதிவு
Not kept as a record|பதிவாக வைக்கப்படாது
Already recorded as|ஏற்கெனவே பதிவானது:
Check and accept|சரிபார்த்து ஏற்கவும்
Accept as a record|பதிவாக ஏற்கவும்
Your corrections are kept with what was read.|உங்கள் திருத்தங்கள் படித்தவற்றுடன் சேர்த்து வைக்கப்படும்.
Check each value against the certificate before accepting.|ஏற்கும் முன் ஒவ்வொரு மதிப்பையும் சான்றிதழுடன் ஒப்பிடுங்கள்.
Every entry has been decided.|எல்லா உள்ளீடுகளும் முடிவு செய்யப்பட்டன.
Read again|மீண்டும் படி
Recorded. It waits for a second person to verify it.|பதிவானது. வேறொருவர் சரிபார்க்கக் காத்திருக்கிறது.
Rejected.|நிராகரிக்கப்பட்டது.
From (separate names with ;)|இருந்து (பெயர்களை ; கொண்டு பிரிக்கவும்)
To (separate names with ;)|இவருக்கு (பெயர்களை ; கொண்டு பிரிக்கவும்)
From|இருந்து
To|இவருக்கு
Extent (sq.ft)|பரப்பு (ச.அடி)
Read|படித்தது
This document has not been read yet|இந்த ஆவணம் இன்னும் படிக்கப்படவில்லை
This entry has already been decided|இந்த உள்ளீடு ஏற்கெனவே முடிவு செய்யப்பட்டது
This entry is not kept as a record; reject it|இந்த உள்ளீடு பதிவாக வைக்கப்படாது; நிராகரிக்கவும்
Entry not found|உள்ளீடு கிடைக்கவில்லை
Entry accepted|உள்ளீடு ஏற்கப்பட்டது
Entry rejected|உள்ளீடு நிராகரிக்கப்பட்டது
PDF, JPG or PNG up to 10 MB. An Encumbrance Certificate PDF from TNREGINET (category Encumbrance) can be read into records; other files are not read yet.|PDF, JPG அல்லது PNG, 10 MB வரை. TNREGINET வில்லங்கச் சான்றிதழ் PDF-ஐ ("வில்லங்கம்" வகை) பதிவுகளாகப் படிக்கலாம்; மற்ற கோப்புகள் இன்னும் படிக்கப்படுவதில்லை.
This file is not an Encumbrance Certificate from TNREGINET. A report or a copy made from one cannot be read here.|இந்தக் கோப்பு TNREGINET வில்லங்கச் சான்றிதழ் அல்ல. அதிலிருந்து தயாரித்த அறிக்கையையோ நகலையோ இங்கே படிக்க முடியாது.
People, roles and skills|மக்கள், பணிப்பங்குகள், திறன்கள்
Accounts and settings|கணக்குகளும் அமைப்புகளும்
Not in any project|எந்தத் திட்டத்திலும் இல்லை
Every property should belong to a project. Open a project and add these under Properties, or choose them when you create a new project.|ஒவ்வொரு சொத்தும் ஒரு திட்டத்தில் இருக்க வேண்டும். ஒரு திட்டத்தைத் திறந்து "சொத்துகள்" பகுதியில் இவற்றைச் சேர்க்கவும், அல்லது புதிய திட்டம் உருவாக்கும்போது தேர்ந்தெடுக்கவும்.
Every property belongs to a project. Create a project first; you register its properties inside it, or choose these when you create it.|ஒவ்வொரு சொத்தும் ஒரு திட்டத்தைச் சேர்ந்தது. முதலில் ஒரு திட்டத்தை உருவாக்குங்கள்; அதன் சொத்துகளை அதற்குள்ளேயே பதிவு செய்யுங்கள், அல்லது உருவாக்கும்போது இவற்றைத் தேர்ந்தெடுங்கள்.
No project yet. Start with a project: choose its type and manager, then register or choose its properties.|இன்னும் திட்டம் இல்லை. ஒரு திட்டத்துடன் தொடங்குங்கள்: அதன் வகையையும் மேலாளரையும் தேர்ந்தெடுத்து, அதன் சொத்துகளைப் பதிவு செய்யுங்கள் அல்லது தேர்ந்தெடுங்கள்.
The form below is filled from the latest sale in the certificate. If that is not your property, choose your entry here; the form changes with it.|கீழுள்ள படிவம் சான்றிதழில் உள்ள கடைசி விற்பனையிலிருந்து நிரப்பப்பட்டது. அது உங்கள் சொத்து இல்லையெனில், இங்கே உங்கள் உள்ளீட்டைத் தேர்ந்தெடுங்கள்; படிவம் அதற்கேற்ப மாறும்.
Sub-division|உட்பிரிவு
Building|கட்டடம்
Door number|கதவு எண்
Location (latitude, longitude)|இருப்பிடம் (அட்சரேகை, தீர்க்கரேகை)
Use my location|என் இருப்பிடத்தைப் பயன்படுத்து
Or in Google Maps right-click the place, click the numbers to copy them, and paste them here.|அல்லது Google Maps-இல் இடத்தை வலது-சொடுக்கி, காட்டப்படும் எண்களைச் சொடுக்கி நகலெடுத்து இங்கே ஒட்டவும்.
This device cannot give its location.|இந்தச் சாதனம் இருப்பிடத்தைத் தர இயலாது.
Finding your location…|உங்கள் இருப்பிடம் கண்டறியப்படுகிறது…
Location on the map|வரைபடத்தில் இருப்பிடம்
Open in Google Maps|Google Maps-இல் திற
Set the location|இருப்பிடத்தை அமை
Set by a person; the survey boundary itself is not drawn.|ஒருவர் அமைத்தது; புல எல்லை வரையப்படவில்லை.
No location is set for this property yet. Set it with Edit property: stand on the site and use your location, or copy the point from Google Maps (right-click the place, then click the numbers shown).|இந்தச் சொத்துக்கு இன்னும் இருப்பிடம் அமைக்கப்படவில்லை. "சொத்தைத் திருத்து" மூலம் அமையுங்கள்: இடத்தில் நின்று உங்கள் இருப்பிடத்தைப் பயன்படுத்துங்கள், அல்லது Google Maps-இலிருந்து புள்ளியை நகலெடுங்கள்.
Enter the location as latitude, longitude, for example 12.916500, 80.092100|இருப்பிடத்தை அட்சரேகை, தீர்க்கரேகை என உள்ளிடுங்கள், எ.கா. 12.916500, 80.092100
This property|இந்தச் சொத்து
Possibly related|தொடர்புடையதாக இருக்கலாம்
The entries name this property's plot, flat or sub-division.|இந்த உள்ளீடுகள் இந்தச் சொத்தின் மனை, குடியிருப்பு அல்லது உட்பிரிவைக் குறிப்பிடுகின்றன.
Same survey number, but the entry does not name a plot or flat. Check whether it covers this property.|அதே புல எண், ஆனால் மனையோ குடியிருப்போ குறிப்பிடப்படவில்லை. இந்தச் சொத்தை உள்ளடக்குகிறதா எனச் சரிபாருங்கள்.
They name another plot, flat or sub-division, so they are not proposed for this property.|இவை வேறு மனை, குடியிருப்பு அல்லது உட்பிரிவைக் குறிப்பிடுவதால் இந்தச் சொத்துக்குப் பரிந்துரைக்கப்படவில்லை.
Accept all for this property|இந்தச் சொத்துக்கானவை அனைத்தையும் ஏற்கவும்
Accept these entries as read? Check them against the certificate first. Each becomes a record pending verification.|படித்தபடியே இவற்றை ஏற்கவா? முதலில் சான்றிதழுடன் ஒப்பிடுங்கள். ஒவ்வொன்றும் சரிபார்ப்புக்குக் காத்திருக்கும் பதிவாகும்.
Every entry about this property has been decided.|இந்தச் சொத்து பற்றிய எல்லா உள்ளீடுகளும் முடிவு செய்யப்பட்டன.
Use the PDF downloaded from TNREGINET. It fills this form, and is kept with the property when you save it; its entries are then shown for review.|TNREGINET-இலிருந்து பதிவிறக்கிய PDF-ஐப் பயன்படுத்துங்கள். அது இந்தப் படிவத்தை நிரப்பும்; சேமிக்கும்போது சொத்துடன் வைக்கப்படும்; அதன் உள்ளீடுகள் பின்னர் சரிபார்ப்புக்குக் காட்டப்படும்.
Patta register|பட்டா பதிவேடு
Entered by your team from the government page or a copy. Nothing is fetched from the government site.|அரசு பக்கத்திலிருந்தோ நகலிலிருந்தோ உங்கள் குழு உள்ளிட்டது. அரசு தளத்திலிருந்து எதுவும் தானாகப் பெறப்படுவதில்லை.
No Patta has been recorded for this property.|இந்தச் சொத்துக்கு பட்டா எதுவும் பதிவு செய்யப்படவில்லை.
Save Patta|பட்டாவைச் சேமி
Patta recorded. It waits for a second person to verify it.|பட்டா பதிவானது. வேறொருவர் சரிபார்க்கக் காத்திருக்கிறது.
TN Patta page|தமிழ்நாடு பட்டா பக்கம்
Scanned copy|வருடிய நகல்
Manual entry|கைமுறை உள்ளீடு
↓ Passport (print)|↓ கடவுச்சீட்டு (அச்சு)
Points for an advocate|வழக்கறிஞர் கவனிக்க வேண்டியவை
From the title chain and the registers of this property. They are prompts for a person, not conclusions.|இந்தச் சொத்தின் உரிமைச் சங்கிலி, பதிவேடுகளிலிருந்து. இவை ஒருவர் பார்க்க வேண்டிய குறிப்புகள்; முடிவுகள் அல்ல.
Nothing is recorded yet, so nothing can be checked. Start with Ownership & Title and the Encumbrance register, or read an EC on the Documents tab.|இன்னும் எதுவும் பதிவாகவில்லை; எனவே சரிபார்க்க எதுவும் இல்லை. உரிமை, வில்லங்கப் பதிவேட்டிலிருந்து தொடங்குங்கள், அல்லது ஆவணங்கள் பகுதியில் வில்லங்கச் சான்றிதழைப் படியுங்கள்.
Ready for a transaction?|பரிவர்த்தனைக்குத் தயாரா?
Open Risk Analysis|இடர் பகுப்பாய்வைத் திற
Waiting for verification|சரிபார்ப்புக்காகக் காத்திருக்கிறது
No record is waiting for a second person.|இரண்டாம் நபருக்காக எந்தப் பதிவும் காத்திருக்கவில்லை.
Legal work and reports|சட்டப் பணியும் அறிக்கைகளும்
No legal step is open and no report is written for this property.|இந்தச் சொத்துக்கு சட்டப் படி எதுவும் திறந்திருக்கவில்லை; அறிக்கையும் எழுதப்படவில்லை.
Write a report|அறிக்கை எழுது
How the main pieces of work are done in LandIntel.|LandIntel-இல் முக்கியப் பணிகள் எப்படிச் செய்யப்படுகின்றன.
Set up the office|அலுவலகத்தை அமைத்தல்
An administrator adds an account for each person who signs in (Administration, Accounts and settings), and people who do not sign in, skills and certificates (People, roles and skills).|உள்நுழையும் ஒவ்வொருவருக்கும் நிர்வாகி கணக்கு சேர்க்கிறார் (நிர்வாகம், கணக்குகளும் அமைப்புகளும்); உள்நுழையாதவர்கள், திறன்கள், சான்றிதழ்களை "மக்கள், பணிப்பங்குகள், திறன்கள்" பகுதியில் சேர்க்கிறார்.
Start a project|திட்டத்தைத் தொடங்குதல்
Projects, New project: choose the type and the manager. Register the properties inside the project; an EC from TNREGINET fills the form.|திட்டங்கள், புதிய திட்டம்: வகையையும் மேலாளரையும் தேர்ந்தெடுங்கள். சொத்துகளைத் திட்டத்திற்குள் பதிவு செய்யுங்கள்; TNREGINET வில்லங்கச் சான்றிதழ் படிவத்தை நிரப்பும்.
Build the team|குழுவை அமைத்தல்
On the project page choose a role, then a person. The list shows who holds what the steps of that role need.|திட்டப் பக்கத்தில் பணிப்பங்கையும் பின்னர் நபரையும் தேர்ந்தெடுங்கள். அந்தப் பங்கின் படிகளுக்குத் தேவையானவை யாரிடம் உள்ளன எனப் பட்டியல் காட்டும்.
Give out the work|வேலையைப் பகிர்தல்
Add a step by choosing its task. Assign each step to a team member. Due dates come from the working days of the step. A person is never booked on two unrelated jobs on the same days.|ஒரு படியை அதன் பணியைத் தேர்ந்தெடுத்துச் சேருங்கள். ஒவ்வொரு படியையும் குழு உறுப்பினருக்கு ஒதுக்குங்கள். கடைசித் தேதி படியின் வேலை நாட்களிலிருந்து வரும். ஒருவர் ஒரே நாட்களில் தொடர்பில்லாத இரண்டு வேலைகளில் இருக்க மாட்டார்.
Do the work|வேலையைச் செய்தல்
The assigned person presses Start, ticks the checklist and presses Submit. Work filed with an office waits under File with an office. The manager approves or returns it.|ஒதுக்கப்பட்டவர் "தொடங்கு" அழுத்தி, பட்டியலைக் குறித்து, "சமர்ப்பி" அழுத்துகிறார். அலுவலகத்தில் சமர்ப்பித்த வேலை அங்கே காத்திருக்கும். மேலாளர் ஒப்புதல் அளிப்பார் அல்லது திருப்பி அனுப்புவார்.
Keep the records|பதிவுகளை வைத்திருத்தல்
On a property: upload documents, read an EC into records, record ownership transfers, encumbrances, court cases, approvals, Patta, valuation and survey. A second person verifies each record.|ஒரு சொத்தில்: ஆவணங்களைப் பதிவேற்றுங்கள், வில்லங்கச் சான்றிதழைப் பதிவுகளாகப் படியுங்கள், உரிமை மாற்றம், வில்லங்கம், வழக்கு, அனுமதி, பட்டா, மதிப்பீடு, அளவை ஆகியவற்றைப் பதிவு செய்யுங்கள். ஒவ்வொரு பதிவையும் இரண்டாம் நபர் சரிபார்க்கிறார்.
Write a report from the records, send it to a reviewer, finalize it. Print the status report of a project for the client.|பதிவுகளிலிருந்து அறிக்கை எழுதி, மதிப்பாய்வாளருக்கு அனுப்பி, இறுதி செய்யுங்கள். வாடிக்கையாளருக்குத் திட்டத்தின் நிலை அறிக்கையை அச்சிடுங்கள்.
Nobody types a status: it follows from the steps. Records are never deleted: a mistake is withdrawn and entered again.|நிலையை யாரும் தட்டச்சு செய்வதில்லை: அது படிகளிலிருந்து வரும். பதிவுகள் அழிக்கப்படுவதில்லை: தவறு திரும்பப் பெறப்பட்டு மீண்டும் உள்ளிடப்படும்.
↓ Export|↓ ஏற்றுமதி
On record|பதிவில் உள்ளவை
Segments|பிரிவுகள்
Kinds of organization|நிறுவன வகைகள்
Inactive|செயலில் இல்லை
Developer|மேம்பாட்டாளர்
Choose what kind of organization it is|நிறுவனத்தின் வகையைத் தேர்ந்தெடுங்கள்
Choose a status|நிலையைத் தேர்ந்தெடுங்கள்
Returned because|திருப்பி அனுப்பிய காரணம்
On hold because|நிறுத்தி வைத்த காரணம்
Open property record|சொத்துப் பதிவைத் திற
Create report|அறிக்கை உருவாக்கு
Every step is approved. Under Property records below, open a property's record to see all its sections, or create its report.|எல்லாப் படிகளும் ஒப்புதல் பெற்றன. சொத்துகள் பகுதியில், ஒரு சொத்தின் பதிவைத் திறந்து அதன் எல்லாப் பிரிவுகளையும் பாருங்கள், அல்லது அதன் அறிக்கையை உருவாக்குங்கள்.
Back to the property|சொத்துக்குத் திரும்பு
A deed is drafted for one property. Choose the property above, or open it from its project and press Draft a document.|ஒரு பத்திரம் ஒரு சொத்துக்காக வரையப்படுகிறது. மேலே சொத்தைத் தேர்ந்தெடுங்கள், அல்லது அதன் திட்டத்திலிருந்து திறந்து ஆவணம் வரை என்பதை அழுத்துங்கள்.
Property records|சொத்துப் பதிவுகள்
Each property has its own record: ownership and title, documents, patta, encumbrance, legal review, valuation, survey, risk and the passport.|ஒவ்வொரு சொத்துக்கும் அதன் சொந்தப் பதிவு உண்டு: உரிமை மற்றும் உரிமை மூலம், ஆவணங்கள், பட்டா, வில்லங்கம், சட்ட ஆய்வு, மதிப்பீடு, நில அளவை, இடர் மற்றும் கடவுச்சீட்டு.
This project has no property yet, so there is no property record to open. Register the property here, or add an existing one under Properties.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை, அதனால் திறக்கச் சொத்துப் பதிவு இல்லை. சொத்தை இங்கே பதிவு செய்யுங்கள், அல்லது சொத்துகள் பகுதியில் ஏற்கனவே உள்ள ஒன்றைச் சேருங்கள்.
The chain starts with a deed more than 30 years old; earlier documents are not usually asked for|பதிவுச் சங்கிலி 30 ஆண்டுகளுக்கு மேல் பழைய பத்திரத்தில் தொடங்குகிறது; அதற்கு முந்தைய ஆவணங்கள் வழக்கமாகக் கேட்கப்படுவதில்லை
Choose a task|ஒரு பணியைத் தேர்ந்தெடுக்கவும்
Tasks are kept by an administrator under People, roles and skills.|பணிகளை நிர்வாகி «நபர்கள், பொறுப்புகள் மற்றும் திறன்கள்» பகுதியில் பராமரிக்கிறார்.
Role name|பொறுப்பின் பெயர்
What this role does|இந்தப் பொறுப்பு செய்வது
Whoever holds this role must have|இந்தப் பொறுப்பில் இருப்பவரிடம் இருக்க வேண்டியவை
＋ Add a skill or certificate|＋ திறன் அல்லது சான்றிதழ் சேர்
No skills or certificates are defined yet. Add them under Skills and certificates first.|திறன்களோ சான்றிதழ்களோ இன்னும் வரையறுக்கப்படவில்லை. முதலில் «திறன்கள் மற்றும் சான்றிதழ்கள்» பகுதியில் சேருங்கள்.
Every step made for this role from now on asks for these, and only people who hold them can be assigned.|இனி இந்தப் பொறுப்புக்காக உருவாக்கப்படும் ஒவ்வொரு படியும் இவற்றைக் கேட்கும்; இவை உள்ளவர்களுக்கு மட்டுமே ஒதுக்க முடியும்.
Save role|பொறுப்பைச் சேமி
Roles|பொறுப்புகள்
＋ Add a role|＋ பொறுப்பு சேர்
The roles a person can hold on a project. Say what each role must hold; steps for that role then ask for it.|ஒரு திட்டத்தில் ஒருவர் வகிக்கக்கூடிய பொறுப்புகள். ஒவ்வொரு பொறுப்புக்கும் தேவையானதைக் குறிப்பிடுங்கள்; அந்தப் பொறுப்புக்கான படிகள் அதைக் கேட்கும்.
New role|புதிய பொறுப்பு
Your own|உங்களுடையது
People in this role|இந்தப் பொறுப்பில் உள்ளவர்கள்
nothing in particular|குறிப்பாக எதுவும் இல்லை
Task name|பணியின் பெயர்
Save task|பணியைச் சேமி
＋ Add a task|＋ பணி சேர்
A step of a workflow is chosen from these tasks. Each says who can do it, how many working days it takes and what must be ticked.|பணிப்பாய்வின் ஒரு படி இந்தப் பணிகளிலிருந்து தேர்ந்தெடுக்கப்படுகிறது. யார் செய்யலாம், எத்தனை வேலை நாட்கள், எவற்றைக் குறியிட வேண்டும் என்பதை ஒவ்வொன்றும் சொல்கிறது.
records a value|மதிப்பைப் பதிவு செய்கிறது
Name the role|பொறுப்புக்குப் பெயரிடுங்கள்
That role is already in the list|அந்தப் பொறுப்பு ஏற்கனவே பட்டியலில் உள்ளது
The project manager is chosen by an administrator; ask skills of the other roles|திட்ட மேலாளரை நிர்வாகி தேர்ந்தெடுக்கிறார்; மற்ற பொறுப்புகளுக்குத் திறன்களைக் கேளுங்கள்
A pre-defined role cannot be removed|முன்வரையறுத்த பொறுப்பை நீக்க முடியாது
Role not found|பொறுப்பு கிடைக்கவில்லை
This role is in use, so it cannot be removed|இந்தப் பொறுப்பு பயன்பாட்டில் உள்ளதால் நீக்க முடியாது
A pre-defined task cannot be changed. Add a task of your own|முன்வரையறுத்த பணியை மாற்ற முடியாது. உங்களுடைய பணியைச் சேருங்கள்
Task not found|பணி கிடைக்கவில்லை
Name the task|பணிக்குப் பெயரிடுங்கள்
That task is already in the list|அந்தப் பணி ஏற்கனவே பட்டியலில் உள்ளது
A pre-defined task cannot be removed|முன்வரையறுத்த பணியை நீக்க முடியாது
A role or a task needs this, so it cannot be removed|ஒரு பொறுப்புக்கோ பணிக்கோ இது தேவை, அதனால் நீக்க முடியாது
Define roles and tasks|பொறுப்புகளையும் பணிகளையும் வரையறுக்கவும்
People, roles and skills: add the roles of your office and say which skills or certificates each role must hold. Under Tasks, add the tasks a workflow step is chosen from.|நபர்கள், பொறுப்புகள் மற்றும் திறன்கள்: உங்கள் அலுவலகத்தின் பொறுப்புகளைச் சேர்த்து, ஒவ்வொரு பொறுப்புக்கும் தேவையான திறன்கள் அல்லது சான்றிதழ்களைக் குறிப்பிடுங்கள். பணிகள் பகுதியில், பணிப்பாய்வுப் படி தேர்ந்தெடுக்கப்படும் பணிகளைச் சேருங்கள்.
asked of the role|பொறுப்புக்குத் தேவை
People in the deeds|பத்திரங்களில் உள்ளவர்கள்
Layout plan|மனைப் பிரிவு வரைபடம்
Who dealt with whom|யார் யாருடன் பரிவர்த்தனை செய்தனர்
Search a name|பெயரைத் தேடு
Search a name, in English or Tamil|ஆங்கிலத்திலோ தமிழிலோ பெயரைத் தேடுங்கள்
Also entries about other plots in the same certificates|அதே சான்றிதழ்களில் மற்ற மனைகள் பற்றிய பதிவுகளும்
No name matches.|எந்தப் பெயரும் பொருந்தவில்லை.
No names could be read for this property.|இந்தச் சொத்துக்குப் பெயர்கள் எதுவும் படிக்க முடியவில்லை.
Part in the deeds|பத்திரங்களில் பங்கு
Gave|கொடுத்தது
Years|ஆண்டுகள்
spellings|எழுத்துக்கூட்டல்கள்
Latest buyer|சமீபத்திய வாங்குபவர்
Received, not passed on|பெற்றார், கைமாற்றவில்லை
Passed it on|கைமாற்றினார்
Earlier owner or seller|முந்தைய உரிமையாளர் அல்லது விற்பவர்
Borrower|கடன் வாங்கியவர்
Other party|மற்ற தரப்பு
Got it from|யாரிடமிருந்து பெற்றார்
Passed it to|யாருக்குக் கைமாற்றினார்
Signed together with|சேர்ந்து கையெழுத்திட்டவர்கள்
Also written as|இப்படியும் எழுதப்பட்டுள்ளது
Always signed alone.|எப்போதும் தனியாகக் கையெழுத்திட்டார்.
Nobody in these records: this person appears only as a giver.|இந்தப் பதிவுகளில் யாரும் இல்லை: இவர் கொடுப்பவராக மட்டுமே வருகிறார்.
Nobody: this person appears only as a receiver.|யாரும் இல்லை: இவர் பெறுபவராக மட்டுமே வருகிறார்.
Read from|படிக்கப்பட்டது
, and the ownership register|, மற்றும் உரிமைப் பதிவேடு
Different spellings of one name are joined only when every word agrees; two names in one deed are never joined.|ஒரே பெயரின் வெவ்வேறு எழுத்துக்கூட்டல்கள் ஒவ்வொரு சொல்லும் ஒத்துப்போனால் மட்டுமே இணைக்கப்படும்; ஒரே பத்திரத்தில் உள்ள இரண்டு பெயர்கள் ஒருபோதும் இணைக்கப்படாது.
No certificate of this property has been read yet; only the ownership register is used.|இந்தச் சொத்தின் சான்றிதழ் எதுவும் இன்னும் படிக்கப்படவில்லை; உரிமைப் பதிவேடு மட்டுமே பயன்படுகிறது.
Open Documents|ஆவணங்களைத் திற
Each row is one registered document, oldest first. Those on the left gave; those on the right received. What each side is called depends on the document.|ஒவ்வொரு வரியும் ஒரு பதிவு ஆவணம், பழையது முதலில். இடப்புறம் உள்ளவர்கள் கொடுத்தனர்; வலப்புறம் உள்ளவர்கள் பெற்றனர்.
another plot|வேறு மனை
may be this property|இந்தச் சொத்தாக இருக்கலாம்
no number|எண் இல்லை
no date|தேதி இல்லை
Who signed together|சேர்ந்து கையெழுத்திட்டவர்கள்
People on the same side of the same document: often family members or co-owners. Check the deed to confirm the relationship.|ஒரே ஆவணத்தின் ஒரே பக்கத்தில் உள்ளவர்கள்: பெரும்பாலும் குடும்பத்தினர் அல்லது இணை உரிமையாளர்கள். உறவை உறுதிசெய்யப் பத்திரத்தைப் பாருங்கள்.
gave together|சேர்ந்து கொடுத்தனர்
received together|சேர்ந்து பெற்றனர்
deed|பத்திரம்
deeds|பத்திரங்கள்
Party|தரப்பு
Show more|மேலும் காட்டு
entries|பதிவுகள்
wide|அகலம்
deep|ஆழம்
size not stated|அளவு குறிப்பிடப்படவில்லை
S.No. not known|சர்வே எண் தெரியவில்லை
named only as a neighbour|அண்டை மனையாக மட்டுமே குறிப்பிடப்பட்டது
this property|இந்தச் சொத்து
Boundaries as its deeds state them|பத்திரங்கள் கூறும் எல்லைகள்
From the latest deed that states them|அவற்றைக் கூறும் சமீபத்திய பத்திரத்திலிருந்து
of its deeds state boundaries|பத்திரங்கள் எல்லைகளைக் கூறுகின்றன
Its deeds state no boundaries.|அதன் பத்திரங்கள் எல்லைகளைக் கூறவில்லை.
written in the short form; check the deed|சுருக்க வடிவில் எழுதப்பட்டுள்ளது; பத்திரத்தைப் பாருங்கள்
Its deeds differ on this side|இந்தப் பக்கத்தில் பத்திரங்கள் வேறுபடுகின்றன
The property drawn from the sizes in its deeds|பத்திரங்களில் உள்ள அளவுகளின்படி வரையப்பட்ட சொத்து
No certificate of this property has been read yet. Upload its Encumbrance Certificate under Documents: the layout is drawn from the boundaries printed in it (north, south, east, west).|இந்தச் சொத்தின் சான்றிதழ் எதுவும் இன்னும் படிக்கப்படவில்லை. ஆவணங்கள் பகுதியில் வில்லங்கச் சான்றிதழைப் பதிவேற்றுங்கள்: அதில் அச்சிடப்பட்ட எல்லைகளிலிருந்து (வடக்கு, தெற்கு, கிழக்கு, மேற்கு) வரைபடம் வரையப்படும்.
certificates|சான்றிதழ்கள்
descriptions with neighbours|அண்டை மனைகளுடன் கூடிய விவரங்கள்
Where each plot lies comes from the neighbours named in the deeds; its size from the lengths printed in them. A dashed outline means no deed gives the size and one was assumed from its row. This is a sketch from the records, not a survey: check it against the FMB sketch and the approved layout.|ஒவ்வொரு மனையின் இடம் பத்திரங்களில் குறிப்பிடப்பட்ட அண்டை மனைகளிலிருந்தும், அளவு அவற்றில் அச்சிடப்பட்ட நீளங்களிலிருந்தும் வருகிறது. புள்ளிக்கோடு என்றால் எந்தப் பத்திரமும் அளவைத் தரவில்லை. இது பதிவுகளிலிருந்து வரைந்த மாதிரி, நில அளவை அல்ல: FMB வரைபடத்துடனும் அங்கீகரிக்கப்பட்ட மனைப் பிரிவுடனும் ஒப்பிடுங்கள்.
The certificates name no neighbouring plots, so no layout can be drawn.|சான்றிதழ்கள் அண்டை மனைகளைக் குறிப்பிடவில்லை, அதனால் வரைபடம் வரைய முடியாது.
The deeds of this property do not name its neighbouring plots, so it is not placed in the layout below.|இந்தச் சொத்தின் பத்திரங்கள் அண்டை மனைகளைக் குறிப்பிடவில்லை, அதனால் கீழே உள்ள வரைபடத்தில் இடம்பெறவில்லை.
size assumed|அனுமானித்த அளவு
Block|தொகுதி
survey|சர்வே
plots|மனைகள்
this property is here|இந்தச் சொத்து இங்கே உள்ளது
plots drawn to scale from the sizes in the deeds|பத்திரங்களில் உள்ள அளவுகளின்படி அளவுகோலில் வரையப்பட்ட மனைகள்
Show only the block of this property|இந்தச் சொத்தின் தொகுதியை மட்டும் காட்டு
Show the other blocks|மற்ற தொகுதிகளைக் காட்டு
Position not stated|இடம் குறிப்பிடப்படவில்லை
These plots have no neighbour named in their deeds, so they cannot be placed.|இந்த மனைகளின் பத்திரங்களில் அண்டை மனை குறிப்பிடப்படவில்லை, அதனால் இடம் வைக்க முடியாது.
Boundaries that do not fit together|ஒன்றோடொன்று பொருந்தாத எல்லைகள்
Where deeds disagree, the drawing follows the larger number of statements. Check these against the original deeds: some are typing slips, others may matter in a boundary dispute.|பத்திரங்கள் முரண்படும் இடத்தில், வரைபடம் அதிக எண்ணிக்கையிலான கூற்றுகளைப் பின்பற்றுகிறது. இவற்றை அசல் பத்திரங்களுடன் ஒப்பிடுங்கள்: சில தட்டச்சுப் பிழைகள், சில எல்லைத் தகராறில் முக்கியமானவை.
says|கூறுகிறது
is on its|அதன் பக்கத்தில் உள்ளது:
the drawing has|வரைபடத்தில் உள்ளது
there|அங்கே
north|வடக்கு
south|தெற்கு
east|கிழக்கு
west|மேற்கு
Other shares of this plot|இந்த மனையின் மற்ற பங்குகள்
The plot is held in undivided shares; these deeds are about the shares of other people, not this property's owner.|மனை பிரிபடாத பாகங்களாக உள்ளது; இந்த ஆவணங்கள் மற்றவர்களின் பங்குகள் பற்றியவை, இந்தச் சொத்தின் உரிமையாளருடையவை அல்ல.
Reject the entries not yet decided in this group? Do this only after checking that none of them is about this property.|இந்தக் குழுவில் முடிவு செய்யப்படாத பதிவுகளை நிராகரிக்கவா? அவற்றில் எதுவும் இந்தச் சொத்தைப் பற்றியது அல்ல என்று சரிபார்த்த பின்னரே இதைச் செய்யுங்கள்.
Reject the rest|மீதியை நிராகரி
another share of this plot|இந்த மனையின் வேறு பங்கு
1 property|1 சொத்து
properties|சொத்துகள்
Show|காட்டு
In no project yet|இன்னும் எந்தத் திட்டத்திலும் இல்லை
Search projects and properties|திட்டங்கள் மற்றும் சொத்துகளைத் தேடு
Search a project, or a property by ID, name, owner or survey number…|ஒரு திட்டத்தை, அல்லது ஒரு சொத்தை எண், பெயர், உரிமையாளர் அல்லது சர்வே எண் மூலம் தேடுங்கள்…
Search|தேடு
Click a project to open it: its workflow and its properties are on separate tabs there.|ஒரு திட்டத்தைத் திறக்க அதைக் கிளிக் செய்யுங்கள்: அதன் பணிமுறையும் சொத்துகளும் அங்கே தனித் தாவல்களில் உள்ளன.
Properties found for|கண்டறியப்பட்ட சொத்துகள்:
No property matches.|எந்தச் சொத்தும் பொருந்தவில்லை.
1 property is in no project.|1 சொத்து எந்தத் திட்டத்திலும் இல்லை.
properties are in no project.|சொத்துகள் எந்தத் திட்டத்திலும் இல்லை.
Hide them|மறை
Show them|காட்டு
Every step is approved. On the Properties tab, open a property's record to see all its sections, or create its report.|அனைத்துப் படிகளும் ஒப்புதல் பெற்றன. சொத்துகள் தாவலில், ஒரு சொத்தின் பதிவைத் திறந்து அனைத்துப் பகுதிகளையும் காணலாம், அல்லது அதன் அறிக்கையை உருவாக்கலாம்.
This project has no property yet. Register it with ＋ Register property, or add one already registered below.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை. ＋ சொத்தைப் பதிவு செய் மூலம் பதிவு செய்யுங்கள், அல்லது ஏற்கனவே பதிவான ஒன்றைக் கீழே சேர்க்கவும்.
This project has no property yet.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை.
Add a property already registered|ஏற்கனவே பதிவான சொத்தைச் சேர்
Your session has ended. Sign in again to carry on where you were.|உங்கள் அமர்வு முடிந்தது. நீங்கள் இருந்த இடத்திலிருந்து தொடர மீண்டும் உள்நுழையுங்கள்.
Page not found|பக்கம் கிடைக்கவில்லை
This address does not lead to a page. It may have been typed wrongly, or the page has moved.|இந்த முகவரி எந்தப் பக்கத்துக்கும் செல்லவில்லை. தவறாகத் தட்டச்சு செய்யப்பட்டிருக்கலாம், அல்லது பக்கம் மாறியிருக்கலாம்.
Fields marked * must be filled.|* குறியிட்ட புலங்களை நிரப்ப வேண்டும்.
The server could not be reached. Check the connection, then try again.|சேவையகத்தை அணுக முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.
Try again|மீண்டும் முயல்
No project yet. Start with a project: choose its type and manager, then register its properties inside it.|இன்னும் திட்டம் இல்லை. ஒரு திட்டத்துடன் தொடங்குங்கள்: அதன் வகையையும் மேலாளரையும் தேர்ந்தெடுத்து, அதற்குள் சொத்துகளைப் பதிவு செய்யுங்கள்.
No project is yours yet. An administrator creates a project and names its manager; it then shows here and under Projects.|இன்னும் உங்களுக்குத் திட்டம் இல்லை. நிர்வாகி ஒரு திட்டத்தை உருவாக்கி அதன் மேலாளரைக் குறிப்பிடுவார்; பின்னர் அது இங்கும் திட்டங்கள் பக்கத்திலும் தெரியும்.
＋ Add an account|＋ கணக்கைச் சேர்
Skip to the page|பக்கத்துக்குச் செல்
Certificates of this project|இந்தத் திட்டத்தின் சான்றிதழ்கள்
Certificate files|சான்றிதழ் கோப்புகள்
＋ Upload certificates|＋ சான்றிதழ்களைப் பதிவேற்று
Uploading|பதிவேற்றுகிறது
uploaded|பதிவேற்றப்பட்டது
not taken|ஏற்கப்படவில்லை
Upload the Encumbrance Certificate PDFs from TNREGINET here once, several at a time. Every property of the project is read from them. A certificate uploaded on a property is counted too.|TNREGINET வில்லங்கச் சான்றிதழ் PDF-களை இங்கே ஒருமுறை, பலவற்றை ஒன்றாகப் பதிவேற்றுங்கள். திட்டத்தின் ஒவ்வொரு சொத்தும் அவற்றிலிருந்து படிக்கப்படும். ஒரு சொத்தில் பதிவேற்றிய சான்றிதழும் கணக்கில் சேரும்.
No certificate yet. Upload the certificates of the survey numbers this project is about.|இன்னும் சான்றிதழ் இல்லை. இந்தத் திட்டம் தொடர்பான சர்வே எண்களின் சான்றிதழ்களைப் பதிவேற்றுங்கள்.
Certificate|சான்றிதழ்
Period searched|தேடிய காலம்
Entries|பதிவுகள்
on the property|சொத்தில்
Could not be read|படிக்க முடியவில்லை
What the certificates say|சான்றிதழ்கள் கூறுவது
Others say|மற்றவை கூறுவது
stated by|கூறியவை
Survey numbers searched|தேடிய சர்வே எண்கள்
Years covered|உள்ளடக்கிய ஆண்டுகள்
No gap|இடைவெளி இல்லை
gap|இடைவெளி
gaps|இடைவெளிகள்
Covered|உள்ளடக்கப்பட்டது
A title is searched for 30 years, up to today. A period no certificate covers must be downloaded and uploaded.|உரிமை 30 ஆண்டுகளுக்கு, இன்று வரை தேடப்படும். எந்தச் சான்றிதழும் உள்ளடக்காத காலத்துக்குப் பதிவிறக்கிப் பதிவேற்ற வேண்டும்.
certificate|சான்றிதழ்
days|நாட்கள்
Properties found in the certificates|சான்றிதழ்களில் கண்டறிந்த சொத்துகள்
Properties found|கண்டறிந்த சொத்துகள்
sub-division|உட்பிரிவு
sub-divisions|உட்பிரிவுகள்
plot|மனை
Tick the sub-divisions this project is about. Every plot in them is registered as it stands; open one to choose single plots or a flat's share.|இந்தத் திட்டம் தொடர்பான உட்பிரிவுகளைத் தேர்ந்தெடுங்கள். அவற்றிலுள்ள ஒவ்வொரு மனையும் அப்படியே பதிவு செய்யப்படும்; தனி மனைகளையோ ஒரு குடியிருப்பின் பங்கையோ தேர்வு செய்ய ஒன்றைத் திறக்கவும்.
Every plot is registered as it stands; open the sub-division to choose single plots or a flat's share.|ஒவ்வொரு மனையும் அப்படியே பதிவு செய்யப்படும்; தனி மனைகளையோ ஒரு குடியிருப்பின் பங்கையோ தேர்வு செய்ய உட்பிரிவைத் திறக்கவும்.
No plot or land could be read from the entries.|பதிவுகளிலிருந்து மனையோ நிலமோ படிக்க முடியவில்லை.
Choose sub-division|உட்பிரிவைத் தேர்ந்தெடு
land, no plot numbers|நிலம், மனை எண்கள் இல்லை
All in this project|அனைத்தும் இந்தத் திட்டத்தில்
In this project|இந்தத் திட்டத்தில்
Registered|பதிவு செய்யப்பட்டது
Land without a plot number|மனை எண் இல்லாத நிலம்
Flat|குடியிருப்பு
an undivided share of plot|மனையின் பிரிபடாத பங்கு:
Present holder on record|பதிவின்படி தற்போதைய உரிமையாளர்
Choose all of survey|சர்வே முழுவதையும் தேர்ந்தெடு:
Register the chosen in this project|தேர்ந்தெடுத்தவற்றை இந்தத் திட்டத்தில் பதிவு செய்
Registering…|பதிவு செய்கிறது…
Clear|நீக்கு
property added to the project|சொத்து திட்டத்தில் சேர்க்கப்பட்டது
properties added to the project|சொத்துகள் திட்டத்தில் சேர்க்கப்பட்டன
Certificates and years covered|சான்றிதழ்களும் உள்ளடக்கிய ஆண்டுகளும்
People and who dealt with whom|நபர்களும் யார் யாருடன் பரிவர்த்தனை செய்தனர் என்பதும்
Only the deeds of|இதன் ஆவணங்கள் மட்டும்:
Show everyone in all the certificates|அனைத்துச் சான்றிதழ்களிலும் உள்ள அனைவரையும் காட்டு
From (seller or giver)|யாரிடமிருந்து (விற்பவர் / கொடுப்பவர்)
To (buyer or receiver)|யாருக்கு (வாங்குபவர் / பெறுபவர்)
This file is not an Encumbrance Certificate from TNREGINET. Use the certificate PDF as downloaded, not a scan or photo.|இந்தக் கோப்பு TNREGINET வில்லங்கச் சான்றிதழ் அல்ல. பதிவிறக்கிய சான்றிதழ் PDF-ஐயே பயன்படுத்துங்கள்; ஸ்கேன் அல்லது புகைப்படம் அல்ல.
This certificate is already uploaded for this project|இந்தச் சான்றிதழ் இந்தத் திட்டத்துக்கு ஏற்கனவே பதிவேற்றப்பட்டுள்ளது
Choose up to 200 properties|200 சொத்துகள் வரை தேர்ந்தெடுங்கள்
Choose from the properties found in the certificates|சான்றிதழ்களில் கண்டறிந்த சொத்துகளிலிருந்து தேர்ந்தெடுங்கள்
What the certificates show for this property|இந்தச் சொத்துக்குச் சான்றிதழ்கள் காட்டுவது
not recorded yet|இன்னும் பதிவு செய்யப்படவில்லை
Not recorded yet|இன்னும் பதிவு செய்யப்படவில்லை
All recorded|அனைத்தும் பதிவு செய்யப்பட்டன
No Encumbrance Certificate has been uploaded for this property or its project. Upload it under Documents, or on the project's Certificates tab.|இந்தச் சொத்துக்கோ அதன் திட்டத்துக்கோ வில்லங்கச் சான்றிதழ் பதிவேற்றப்படவில்லை. ஆவணங்கள் பகுதியிலோ திட்டத்தின் சான்றிதழ்கள் தாவலிலோ பதிவேற்றுங்கள்.
Read by software from the certificates below. An entry counts only once a person has accepted it into the registers and a second person has verified it.|கீழுள்ள சான்றிதழ்களிலிருந்து மென்பொருள் படித்தது. ஒருவர் பதிவேட்டில் ஏற்று, இரண்டாம் நபர் சரிபார்த்த பின்னரே ஒரு பதிவு கணக்கில் கொள்ளப்படும்.
certificate of the project|திட்டத்தின் சான்றிதழ்
In the registers|பதிவேடுகளில்
No entry of these certificates names this property.|இந்தச் சான்றிதழ்களின் எந்தப் பதிவும் இந்தச் சொத்தைக் குறிப்பிடவில்லை.
Also entries that may be about this property|இந்தச் சொத்தைப் பற்றியதாக இருக்கக்கூடிய பதிவுகளும்
Checked|சரிபார்ப்பு
File missing on the server|சேவையகத்தில் கோப்பு இல்லை
The stored file of a certificate is missing on the server, so it cannot be read. Upload it again, or restore the documents folder from a backup.|ஒரு சான்றிதழின் சேமித்த கோப்பு சேவையகத்தில் இல்லை; எனவே அதைப் படிக்க முடியாது. மீண்டும் பதிவேற்றுங்கள், அல்லது ஆவணக் கோப்புறையை காப்புப்பிரதியிலிருந்து மீட்டெடுங்கள்.
Deeds in the certificates, oldest first|சான்றிதழ்களிலுள்ள ஆவணங்கள், பழையது முதலில்
Deeds, oldest first|ஆவணங்கள், பழையது முதலில்
Deed history|ஆவண வரலாறு
No certificate has been read for this yet.|இதற்கு இன்னும் சான்றிதழ் படிக்கப்படவில்லை.
Read by software from the certificates. “Came from” is the earlier deed a deed names as its source: ✓ when that deed is in the certificates too.|சான்றிதழ்களிலிருந்து மென்பொருள் படித்தது. “மூல ஆவணம்” என்பது ஓர் ஆவணம் தன் மூலமாகக் குறிப்பிடும் முந்தைய ஆவணம்: அதுவும் சான்றிதழ்களில் இருந்தால் ✓.
deed names a source that is not in the certificates.|ஆவணம் சான்றிதழ்களில் இல்லாத மூலத்தைக் குறிப்பிடுகிறது.
deeds name a source that is not in the certificates.|ஆவணங்கள் சான்றிதழ்களில் இல்லாத மூலத்தைக் குறிப்பிடுகின்றன.
mortgage has no release in the certificates.|அடமானத்துக்குச் சான்றிதழ்களில் விடுவிப்பு இல்லை.
mortgages have no release in the certificates.|அடமானங்களுக்குச் சான்றிதழ்களில் விடுவிப்பு இல்லை.
doc|ஆவணம்
in|இல்
Loan|கடன்
no release found|விடுவிப்பு காணப்படவில்லை
released by|விடுவித்தது:
Came from|மூல ஆவணம்
not in the certificates|சான்றிதழ்களில் இல்லை
Show less|குறைவாகக் காட்டு
Show all|முழுவதும் காட்டு
Back to the properties found|கண்டறிந்த சொத்துகளுக்குத் திரும்பு
Choose a sub-division or a plot under Properties found, and press History.|கண்டறிந்த சொத்துகளில் ஓர் உட்பிரிவையோ மனையையோ தேர்ந்தெடுத்து, வரலாறு என்பதை அழுத்துங்கள்.
Choose a sub-division or a plot|ஓர் உட்பிரிவையோ மனையையோ தேர்ந்தெடுங்கள்
Choose PDF files|PDF கோப்புகளைத் தேர்ந்தெடுங்கள்
Encumbrance Certificate files|வில்லங்கச் சான்றிதழ் கோப்புகள்
or drop the PDF files here. Several can be chosen together.|அல்லது PDF கோப்புகளை இங்கே இழுத்து விடுங்கள். பலவற்றை ஒன்றாகத் தேர்ந்தெடுக்கலாம்.
Drop the PDF files to upload them|பதிவேற்ற PDF கோப்புகளை இங்கே விடுங்கள்
Drag the certificate PDFs onto this box, or use the button. Several can be chosen together.|சான்றிதழ் PDF-களை இந்தப் பெட்டியில் இழுத்து விடுங்கள், அல்லது பொத்தானைப் பயன்படுத்துங்கள். பலவற்றை ஒன்றாகத் தேர்ந்தெடுக்கலாம்.
already there|ஏற்கனவே உள்ளது
Show the workflow|பணிமுறையைக் காட்டு
By task|பணி வாரியாக
By property|சொத்து வாரியாக
Each task is done for every property on its own: its own person, dates and approval.|ஒவ்வொரு பணியும் ஒவ்வொரு சொத்துக்கும் தனியாகச் செய்யப்படும்: தனி நபர், தேதிகள், ஒப்புதல்.
properties approved|சொத்துகள் ஒப்புதல் பெற்றன
Timeline|காலவரிசை
This project has no steps yet.|இந்தத் திட்டத்தில் இன்னும் படிகள் இல்லை.
Each bar is a task from its start to its due date. A later stage starts when the stage before it ends. An outlined bar has no dates yet: it is placed from its working days.|ஒவ்வொரு பட்டையும் ஒரு பணியின் தொடக்கம் முதல் கெடு தேதி வரை. முந்தைய நிலை முடிந்ததும் அடுத்த நிலை தொடங்கும். வெற்றுக் கோட்டுப் பட்டைக்கு இன்னும் தேதிகள் இல்லை: அது வேலை நாட்களின்படி வைக்கப்பட்டுள்ளது.
planned, no dates yet|திட்டமிட்டது, இன்னும் தேதி இல்லை
task is late|பணி தாமதம்
tasks are late|பணிகள் தாமதம்
`,ur={Jan:`ஜன.`,Feb:`பிப்.`,Mar:`மார்.`,Apr:`ஏப்.`,May:`மே`,Jun:`ஜூன்`,Jul:`ஜூலை`,Aug:`ஆக.`,Sep:`செப்.`,Oct:`அக்.`,Nov:`நவ.`,Dec:`டிச.`},dr={en:{label:`English`},ta:{label:`தமிழ்`,entries:new Map(lr.split(`
`).filter(Boolean).map(e=>e.split(`|`))),patterns:[[/^(\d+) waiting to sync$/,e=>`${e[1]} ஒத்திசைக்கக் காத்திருக்கின்றன`],[/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/,(e,t)=>`${e[1]} ${ur[e[2]]} ${e[3]}`],[/^\+ ?([\d.]+%) this month$/,e=>`இந்த மாதம் +${e[1]}`],[/^(\d+) received this week$/,e=>`இந்த வாரம் ${e[1]} வந்தவை`],[/^(\d+) approaching SLA$/,e=>`${e[1]} பணிகளின் SLA கெடு நெருங்குகிறது`],[/^(\d+) properties$/,e=>`${e[1]} சொத்துகள்`],[/^(\d+) pages$/,e=>`${e[1]} பக்கங்கள்`],[/^(\d+) min ago$/,e=>`${e[1]} நிமிடங்களுக்கு முன்`],[/^1 hour ago$/,()=>`1 மணி நேரத்திற்கு முன்`],[/^(\d+) hours ago$/,e=>`${e[1]} மணி நேரத்திற்கு முன்`],[/^(\d+) documents indexed$/,e=>`${e[1]} ஆவணங்கள் அட்டவணைப்படுத்தப்பட்டன`],[/^(\d+ \/ \d+) documents$/,e=>`${e[1]} ஆவணங்கள்`],[/^(\d+) reviewed$/,e=>`${e[1]} ஆய்வு செய்தவை`],[/^(\d+) pending$/,e=>`${e[1]} நிலுவை`],[/^(\d+) high priority$/,e=>`${e[1]} உயர் முன்னுரிமை`],[/^(\d+) linked$/,e=>`${e[1]} இணைக்கப்பட்டவை`],[/^(\d+) shown$/,e=>`${e[1]} காட்டப்படுகின்றன`],[/^([\d.]+) days$/,e=>`${e[1]} நாட்கள்`],[/^Target: (\d+) days$/,e=>`இலக்கு: ${e[1]} நாட்கள்`],[/^Survey (\d.*)$/,e=>`சர்வே எண் ${e[1]}`],[/^([\d,]+) sq\.ft built-up$/,e=>`${e[1]} ச.அடி கட்டடப் பரப்பு`],[/^([\d,]+) sq\.ft UDS$/,e=>`${e[1]} ச.அடி UDS`],[/^([\d,]+) sq\.ft$/,e=>`${e[1]} ச.அடி`],[/^(.+) Sub-Registrar Office$/,e=>`${e[1]} சார் பதிவாளர் அலுவலகம்`],[/^Comparable ([A-Z])$/,e=>`ஒப்பீட்டுச் சொத்து ${e[1]}`],[/^(Stage|Risk|Registered owner|Property reference): (.+)$/,(e,t)=>`${t(e[1])}: ${t(e[2])}`],[/^Required: (.+)$/,e=>`தேவையான விவரங்கள்: ${e[1]}`],[/^(\S+) registered\.$/,e=>`${e[1]} பதிவு செய்யப்பட்டது.`],[/^(\S+) created\.$/,e=>`${e[1]} உருவாக்கப்பட்டது.`]]}};function fr(e,t){let n=dr[e];if(!n?.entries||typeof t!=`string`)return t;let r=t=>fr(e,t);if(n.entries.has(t))return n.entries.get(t);let i=t.match(/^([＋↓⌕✓]\s+)(.+)$|^(.+?)(\s+→)$/);if(i)return i[1]?i[1]+r(i[2]):r(i[3])+i[4];for(let e of[` · `,` – `])if(t.includes(e))return t.split(e).map(r).join(e);for(let[e,i]of n.patterns){let n=t.match(e);if(n)return i(n,r)}return t}var pr=o((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.fragment`);function r(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=n,e.jsx=r,e.jsxs=r})),mr=o(((e,t)=>{t.exports=pr()})),M=mr(),hr=`propintel.language`,gr=(0,_.createContext)(null),_r=()=>{try{return localStorage.getItem(hr)}catch{return null}};function vr({children:e}){let[t,n]=(0,_.useState)(()=>Object.hasOwn(dr,_r()??``)?_r():`en`);(0,_.useEffect)(()=>{document.documentElement.lang=t;try{localStorage.setItem(hr,t)}catch{}},[t]);let r=(0,_.useCallback)(e=>fr(t,e),[t]),i=(0,_.useMemo)(()=>({code:t,setCode:n,t:r}),[t,r]);return(0,M.jsx)(gr.Provider,{value:i,children:e})}var yr=()=>(0,_.useContext)(gr),br=()=>(0,_.useContext)(gr).t;function xr(){let{code:e,setCode:t}=yr();return(0,M.jsx)(`select`,{className:`language`,"aria-label":`Language / மொழி`,value:e,onChange:e=>t(e.target.value),children:Object.entries(dr).map(([e,{label:t}])=>(0,M.jsx)(`option`,{value:e,lang:e,children:t},e))})}var Sr=(0,_.createContext)(null),Cr=()=>(0,_.useContext)(Sr),wr={green:[`Verified`,`Completed`,`Active`,`Issued`,`Indexed`,`Reviewed`,`Drafted`,`Complete`,`Match deed`,`Low`,`Ready for review`,`Archived`],red:[`Adverse finding`,`Rejected`,`Disputed`,`High`,`Missing`,`Missing link`,`Needs review`,`Investigate`,`Open`,`Overdue`],blue:[`Not available`,`Withdrawn`,`Superseded`,`To verify`,`Not assessed`,`Not started`,`Not initiated`,`To be assigned`,`Data source required`,`Not uploaded`,`Workflow step`,`To assess`,`Valuation scheduled`,`Verification in progress`,`In progress`,`Invited`,`Data required`]};function Tr({children:e,tone:t}){let n=br(),r=Object.keys(wr).find(t=>wr[t].includes(e))||`amber`;return(0,M.jsx)(`span`,{className:`pill ${t||r}`,children:n(e)})}function Er({title:e,sub:t,children:n}){let r=br();return(0,M.jsxs)(`div`,{className:`heading`,children:[(0,M.jsxs)(`div`,{children:[(0,M.jsx)(`div`,{className:`eyebrow`,children:r(`Land Intelligence Platform`)}),(0,M.jsx)(`h1`,{children:r(e)}),(0,M.jsx)(`p`,{children:r(t)})]}),(0,M.jsx)(`div`,{className:`actions`,children:n})]})}function Dr({items:e}){let t=br();return(0,M.jsx)(`div`,{className:`grid stats`,children:e.map(([e,n,r,i])=>(0,M.jsxs)(`div`,{className:`card`,children:[(0,M.jsxs)(`div`,{className:`statlabel`,children:[t(e),(0,M.jsx)(`span`,{className:`staticon`,"aria-hidden":`true`,children:i})]}),(0,M.jsx)(`div`,{className:`statnum`,children:t(n)}),(0,M.jsx)(`div`,{className:`statfoot`,children:t(r)})]},e))})}function Or({title:e,name:t,onClose:n,children:r}){let i=br();return(0,M.jsxs)(`section`,{className:`editpanel`,"aria-label":`${i(e)}${t?`: ${t}`:``}`,children:[(0,M.jsxs)(`div`,{className:`editbar`,children:[(0,M.jsxs)(`b`,{children:[(0,M.jsx)(`span`,{"aria-hidden":`true`,children:`✎`}),` `,i(e),t&&`: ${t}`]}),n&&(0,M.jsx)(`button`,{type:`button`,className:`btn`,onClick:n,children:i(`Close`)})]}),r]})}function kr({title:e,aside:t,className:n=``,id:r,children:i}){let a=br();return(0,M.jsxs)(`div`,{className:`card ${n}`,id:r,children:[e&&(0,M.jsxs)(`div`,{className:`sectionhead`,children:[(0,M.jsx)(`h2`,{children:a(e)}),typeof t==`string`?(0,M.jsx)(`span`,{children:a(t)}):t]}),i]})}function Ar({headers:e,rows:t,status:n=[]}){let r=br();return(0,M.jsxs)(`div`,{className:`tablewrap`,children:[(0,M.jsxs)(`table`,{children:[(0,M.jsx)(`thead`,{children:(0,M.jsx)(`tr`,{children:e.map(e=>(0,M.jsx)(`th`,{scope:`col`,children:r(e)},e))})}),(0,M.jsx)(`tbody`,{children:t.map((e,t)=>(0,M.jsx)(`tr`,{children:e.map((e,t)=>(0,M.jsx)(`td`,{children:n.includes(t)?(0,M.jsx)(Tr,{children:e}):t===0?(0,M.jsx)(`strong`,{children:r(e)}):r(e)},t))},t))})]}),!t.length&&(0,M.jsx)(`p`,{className:`statfoot`,children:r(`Nothing to show.`)})]})}function jr({items:e,tone:t,label:n}){let r=br();return e.map(e=>{let[i,a]=Array.isArray(e)?e:[e,n];return(0,M.jsxs)(`div`,{className:`listrow`,children:[(0,M.jsx)(`span`,{children:r(i)}),(0,M.jsx)(Tr,{tone:t,children:a})]},i)})}function Mr({items:e}){let t=br(),n=[`Sub-division`,`Plot number`,`Flat number`,`Building`,`Door number`];return(0,M.jsx)(`div`,{className:`keyvalue`,children:e.filter(([e,t])=>t||!n.includes(e)).map(([e,n])=>(0,M.jsxs)(`div`,{className:`kv`,children:[(0,M.jsx)(`small`,{children:t(e)}),(0,M.jsx)(`b`,{children:t(n)||`—`})]},e))})}function Nr({label:e,value:t,suffix:n=`%`}){let r=br();return(0,M.jsxs)(`div`,{className:`listrow`,style:{display:`block`},children:[(0,M.jsxs)(`div`,{className:`statlabel`,children:[(0,M.jsx)(`b`,{children:r(e)}),(0,M.jsxs)(`span`,{children:[t,n]})]}),(0,M.jsx)(`div`,{className:`progress`,children:(0,M.jsx)(`span`,{style:{width:`${t}%`}})})]})}function Pr({items:e}){let t=br();return(0,M.jsx)(`div`,{className:`activity`,children:e.map(([e,n,r])=>(0,M.jsxs)(`div`,{className:`event`,children:[(0,M.jsx)(`b`,{children:t(e)}),(0,M.jsxs)(`small`,{children:[t(n),` · `,t(r)]})]},e))})}function Fr({children:e,primary:t}){let{toast:n}=Cr(),r=br();return(0,M.jsx)(`button`,{type:`button`,className:`btn unavailable ${t?`primary`:``}`,"aria-disabled":`true`,title:r(`Not connected yet: demo only.`),onClick:()=>n(`Not connected yet: demo only.`),children:r(e)})}function Ir({error:e}){let t=br();return e?(0,M.jsxs)(`p`,{className:`error`,role:`alert`,children:[t(e),` `,(0,M.jsx)(`button`,{type:`button`,className:`btn`,onClick:()=>window.location.reload(),children:t(`Try again`)})]}):(0,M.jsx)(`p`,{role:`status`,children:t(`Loading…`)})}var Lr=({id:e,children:t})=>(0,M.jsx)(Fn,{to:`/properties/${e}`,children:t});function Rr({title:e,onClose:t,children:n}){let r=(0,_.useRef)(null),i=br();return(0,_.useEffect)(()=>{r.current.open||r.current.showModal()},[]),(0,M.jsxs)(`dialog`,{ref:r,onClose:t,"aria-label":i(e),children:[(0,M.jsxs)(`div`,{className:`sectionhead`,children:[(0,M.jsx)(`h2`,{children:i(e)}),(0,M.jsx)(`button`,{type:`button`,className:`btn`,onClick:t,"aria-label":i(`Close`),children:`✕`})]}),n]})}var zr=(0,_.createContext)({signInRequired:!1,user:null});function Br(){let{signInRequired:e,user:t,signOut:n}=(0,_.useContext)(zr);return{signedIn:e&&!!t,user:t,signOut:n,isAdmin:t?.role===`Administrator`,isPlatform:t?.role===`Platform administrator`,isOwner:t?.role===`Property owner`,isParticipant:t?.role===`Project participant`}}function Vr(e,t){let[n,r]=(0,_.useState)(``),[i,a]=(0,_.useState)(!1);return{error:n,busy:i,submit:async n=>{n.preventDefault(),a(!0),r(``);try{t(await ar(e,Object.fromEntries(new FormData(n.target))))}catch(e){r(e.message),a(!1)}},clear:()=>{n&&r(``)}}}function Hr({onSignedIn:e,ended:t=!1}){let n=br(),{error:r,busy:i,submit:a,clear:o}=Vr(`/login`,e);return(0,M.jsx)(`main`,{className:`signin`,children:(0,M.jsxs)(`div`,{className:`card`,children:[(0,M.jsxs)(`div`,{className:`sectionhead`,children:[(0,M.jsx)(`h1`,{children:`LandIntel`}),(0,M.jsx)(xr,{})]}),t&&(0,M.jsx)(`p`,{className:`hint`,role:`status`,children:n(`Your session has ended. Sign in again to carry on where you were.`)}),(0,M.jsxs)(`form`,{className:`form`,onSubmit:a,onInput:o,children:[(0,M.jsxs)(`label`,{className:`full`,children:[n(`Email`),(0,M.jsx)(`input`,{name:`email`,type:`email`,autoComplete:`username`,required:!0,autoFocus:!0})]}),(0,M.jsxs)(`label`,{className:`full`,children:[n(`Password`),(0,M.jsx)(`input`,{name:`password`,type:`password`,autoComplete:`current-password`,required:!0})]}),r&&(0,M.jsx)(`p`,{className:`error full`,role:`alert`,children:n(r)}),(0,M.jsx)(`button`,{className:`btn primary full`,disabled:i,children:n(`Sign in`)})]}),(0,M.jsx)(`p`,{className:`statfoot`,children:n(`Ask your administrator for an account or a new password.`)}),(0,M.jsx)(`p`,{className:`statfoot`,children:(0,M.jsxs)(Fn,{to:`/`,children:[`← `,n(`Back to the website`)]})})]})})}function Ur({onClose:e}){let t=br(),{toast:n}=Cr(),{error:r,busy:i,submit:a,clear:o}=Vr(`/password`,()=>{n(`Password changed.`),e()});return(0,M.jsx)(Rr,{title:`Change password`,onClose:e,children:(0,M.jsxs)(`form`,{className:`form`,onSubmit:a,onInput:o,children:[(0,M.jsxs)(`label`,{className:`full`,children:[t(`Current password`),(0,M.jsx)(`input`,{name:`current`,type:`password`,autoComplete:`current-password`,required:!0})]}),(0,M.jsxs)(`label`,{className:`full`,children:[t(`New password`),(0,M.jsx)(`input`,{name:`next`,type:`password`,autoComplete:`new-password`,minLength:10,required:!0})]}),(0,M.jsx)(`p`,{className:`statfoot full`,children:t(`The password needs at least 10 characters, with a capital letter, a small letter and a number`)}),r&&(0,M.jsx)(`p`,{className:`error full`,role:`alert`,children:t(r)}),(0,M.jsx)(`button`,{className:`btn primary full`,disabled:i,children:t(`Change password`)})]})})}var Wr=(0,_.lazy)(()=>er(()=>import(`./Site-CGF_mzql.js`),__vite__mapDeps([0,1,2]))),Gr=(0,_.lazy)(()=>er(()=>import(`./Shell-D9tYcZTo.js`),__vite__mapDeps([3,1,4]))),Kr=(0,_.lazy)(()=>er(()=>import(`./FieldApp-Cy3txXP9.js`),__vite__mapDeps([5,6]))),qr=(0,_.lazy)(()=>er(()=>import(`./PricingReport-BgeHBJSL.js`),__vite__mapDeps([7,8]))),Jr=/^\/(platform|solutions|capabilities|services|resources|request-demo|contact|legal\/[a-z-]+)?\/?$/;function Yr(){let{pathname:e}=gt(),[t,n]=(0,_.useState)(0),[r,i]=(0,_.useState)(null),{data:a,error:o}=cr(`/me`,t);(0,_.useEffect)(()=>{a&&i(a)},[a]),(0,_.useEffect)(()=>{let e=()=>i(e=>e&&{...e,user:null,ended:e.ended||!!e.user});return window.addEventListener(`propintel:signed-out`,e),()=>window.removeEventListener(`propintel:signed-out`,e)},[]);let s=(0,_.useMemo)(()=>r&&{...r,signOut:async()=>{await ar(`/logout`,{}).catch(()=>{}),i(e=>({...e,user:null})),n(e=>e+1)}},[r]),c=!!s?.signInRequired&&!!s.user;return Jr.test(e)?e===`/`&&c?(0,M.jsx)(A,{to:`/dashboard`,replace:!0}):e!==`/`||s||o?(0,M.jsx)(_.Suspense,{fallback:null,children:(0,M.jsx)(Wr,{})}):null:s?e===`/login`&&(c||!s.signInRequired)?(0,M.jsx)(A,{to:`/dashboard`,replace:!0}):s.signInRequired&&!s.user?(0,M.jsx)(Hr,{onSignedIn:i,ended:s.ended}):/^\/pricing-report\//.test(e)?(0,M.jsx)(zr.Provider,{value:s,children:(0,M.jsx)(_.Suspense,{fallback:(0,M.jsx)(`div`,{className:`signin`,children:(0,M.jsx)(Ir,{})}),children:(0,M.jsx)(qr,{})})}):/^\/field\/?$/.test(e)?(0,M.jsx)(zr.Provider,{value:s,children:(0,M.jsx)(_.Suspense,{fallback:(0,M.jsx)(`div`,{className:`signin`,children:(0,M.jsx)(Ir,{})}),children:(0,M.jsx)(Kr,{},s.user?.email??``)})}):(0,M.jsx)(zr.Provider,{value:s,children:(0,M.jsx)(_.Suspense,{fallback:(0,M.jsx)(`div`,{className:`signin`,children:(0,M.jsx)(Ir,{})}),children:(0,M.jsx)(Gr,{},s.user?.email??``)})}):(0,M.jsx)(`div`,{className:`signin`,children:(0,M.jsx)(Ir,{error:o})})}var Xr=Pn,Zr={basename:`/`.replace(/\/$/,``)||`/`};window.addEventListener(`vite:preloadError`,e=>{let t=Number(sessionStorage.getItem(`reloadedAt`)||0);Date.now()-t<6e4||(e.preventDefault(),sessionStorage.setItem(`reloadedAt`,String(Date.now())),window.location.reload())}),(0,qn.createRoot)(document.getElementById(`root`)).render((0,M.jsx)(_.StrictMode,{children:(0,M.jsx)(vr,{children:(0,M.jsx)(Xr,{...Zr,children:(0,M.jsx)(Yr,{})})})}));export{In as A,c as B,ir as C,sr as D,rr as E,gt as F,yt as I,Ct as L,Gt as M,Kt as N,cr as O,Jt as P,Vn as R,tr as S,ar as T,Sr as _,Or as a,br as b,Er as c,Rr as d,Tr as f,Ar as g,Dr as h,Fr as i,A as j,Fn as k,Ir as l,jr as m,Br as n,Pr as o,Lr as p,kr as r,Mr as s,Ur as t,Nr as u,Cr as v,or as w,mr as x,xr as y,u as z};