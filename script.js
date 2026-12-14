// --- 1. النظام والمتصفح ---
document.getElementById('ua').textContent = navigator.userAgent;
document.getElementById('platform').textContent = navigator.platform || 'غير محدد';
document.getElementById('languages').textContent = `${navigator.language} (الكل: ${navigator.languages ? navigator.languages.join(', ') : 'غير متاح'})`;

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const offset = -new Date().getTimezoneOffset() / 60;
document.getElementById('timezone').textContent = `${tz} (UTC${offset >= 0 ? '+' : ''}${offset})`;

document.getElementById('cookies').textContent = navigator.cookieEnabled ? 'مفعلة' : 'معطلة';
document.getElementById('dnt').textContent = navigator.doNotTrack === '1' ? 'مفعل' : 'غير مفعل';
document.getElementById('webdriver').textContent = navigator.webdriver ? 'نعم (متصفح آلي)' : 'لا (تصفح طبيعي)';
document.getElementById('referrer').textContent = document.referrer || 'دخول مباشر (لا يوجد)';
document.getElementById('onlineStatus').textContent = navigator.onLine ? 'متصل' : 'غير متصل';

if (navigator.connection) {
    document.getElementById('connection').textContent = `النوع: ${navigator.connection.effectiveType} | السرعة: ${navigator.connection.downlink} Mbps | التأخير: ${navigator.connection.rtt} ms`;
}

// --- 2. العتاد والشاشة ---
document.getElementById('screenRes').textContent = `${screen.width} × ${screen.height} بكسل`;
document.getElementById('availScreen').textContent = `${screen.availWidth} × ${screen.availHeight} بكسل`;
document.getElementById('windowSize').textContent = `${window.innerWidth} × ${window.innerHeight} بكسل`;
document.getElementById('pixelRatio').textContent = window.devicePixelRatio || 1;
document.getElementById('colorDepth').textContent = `${screen.colorDepth} بت | HDR: ${window.matchMedia('(dynamic-range: high)').matches ? 'مدعوم' : 'قياسي'}`;
document.getElementById('touchPoints').textContent = navigator.maxTouchPoints > 0 ? `${navigator.maxTouchPoints} نقاط (لمس)` : '0 (غير مدعوم)';
document.getElementById('cores').textContent = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} أنوية` : 'غير متاح';
document.getElementById('ram').textContent = navigator.deviceMemory ? `${navigator.deviceMemory} GB (تقريبي)` : 'مخفي';

function getGPUInfo() {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return 'غير مدعوم';
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        return debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'مخفي';
    } catch (e) { return 'غير متاح'; }
}
document.getElementById('gpu').textContent = getGPUInfo();

if ('getBattery' in navigator) {
    navigator.getBattery().then(battery => {
        const updateBattery = () => {
            const level = Math.round(battery.level * 100);
            const charging = battery.charging ? 'قيد الشحن' : 'على البطارية';
            document.getElementById('battery').textContent = `${level}% (${charging})`;
        };
        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
    });
} else {
    document.getElementById('battery').textContent = 'غير مدعوم';
}

// --- 3. فحوصات متقدمة ---
function detectFonts() {
    const baseFonts = ['monospace', 'sans-serif', 'serif'];
    const testFonts = ['Arial', 'Tahoma', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia', 'Comic Sans MS', 'Impact', 'Segoe UI', 'Cairo', 'Amiri', 'Roboto'];
    const testString = "mmmmmmmmmmlli";
    const span = document.createElement("span");
    span.style.fontSize = "72px";
    span.style.position = "absolute";
    span.style.left = "-9999px";
    span.innerHTML = testString;
    document.body.appendChild(span);

    const defaultWidths = {};
    baseFonts.forEach(font => {
        span.style.fontFamily = font;
        defaultWidths[font] = span.offsetWidth;
    });

    const detected = [];
    testFonts.forEach(font => {
        let matched = false;
        baseFonts.forEach(base => {
            span.style.fontFamily = `'${font}', ${base}`;
            if (span.offsetWidth !== defaultWidths[base]) matched = true;
        });
        if (matched) detected.push(font);
    });
    document.body.removeChild(span);
    return detected.length > 0 ? detected.join(', ') : 'الخطوط الافتراضية فقط';
}
document.getElementById('fonts').textContent = detectFonts();

const featuresList = [
    `WebGL: ${!!window.WebGLRenderingContext ? 'نعم' : 'لا'}`,
    `WebAssembly: ${typeof WebAssembly === 'object' ? 'نعم' : 'لا'}`,
    `ServiceWorker: ${'serviceWorker' in navigator ? 'نعم' : 'لا'}`,
    `Bluetooth API: ${'bluetooth' in navigator ? 'نعم' : 'لا'}`,
    `USB API: ${'usb' in navigator ? 'نعم' : 'لا'}`
];
document.getElementById('features').textContent = featuresList.join(' | ');
async function checkPermissionsStatus() {
    if (!navigator.permissions) {
        document.getElementById('permissions').textContent = 'واجهة الأذونات غير مدعومة';
        return;
    }
    const permNames = ['geolocation', 'notifications', 'camera', 'microphone'];
    const results = [];
    for (const name of permNames) {
        try {
            const status = await navigator.permissions.query({ name });
            results.push(`${name}: ${status.state}`);
        } catch (e) {}
    }
    document.getElementById('permissions').textContent = results.length > 0 ? results.join(' | ') : 'غير متاح';
}
checkPermissionsStatus();

window.addEventListener('deviceorientation', (event) => {
    if (event.alpha !== null) {
        document.getElementById('sensors').textContent = `Alpha: ${Math.round(event.alpha)}° | Beta: ${Math.round(event.beta)}° | Gamma: ${Math.round(event.gamma)}°`;
    }
}, { once: true });

const t0 = performance.now();
let calc = 0;
for (let i = 0; i < 5000000; i++) { calc += Math.sqrt(i); }
const t1 = performance.now();
document.getElementById('benchmark').textContent = `${(t1 - t0).toFixed(2)} مللي ثانية (لـ 5 ملايين عملية حسابية)`;

// --- 4. البصمات الرقمية ---
function getCanvasFingerprint() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("AdvDiagnostic_2026", 2, 15);
    const dataUrl = canvas.toDataURL();
    let hash = 0;
    for (let i = 0; i < dataUrl.length; i++) {
        hash = ((hash << 5) - hash) + dataUrl.charCodeAt(i);
        hash |= 0;
    }
    return 'CNV-' + Math.abs(hash).toString(16).toUpperCase();
}
document.getElementById('canvasFp').textContent = getCanvasFingerprint();

function getWebGLFingerprint() {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl');
        if (!gl) return 'غير مدعوم';
        const params = [
            gl.getParameter(gl.VERSION),
            gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
            gl.getParameter(gl.MAX_TEXTURE_SIZE)
        ].join('|');
        let hash = 0;
        for (let i = 0; i < params.length; i++) {
            hash = ((hash << 5) - hash) + params.charCodeAt(i);
            hash |= 0;
        }
        return 'WGL-' + Math.abs(hash).toString(16).toUpperCase();
    } catch (e) { return 'غير متاح'; }
}
document.getElementById('webglFp').textContent = getWebGLFingerprint();

function getAudioFingerprint() {
    try {
        const AudioCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!AudioCtx) {
            document.getElementById('audioFp').textContent = 'غير مدعوم';
            return;
        }
        const context = new AudioCtx(1, 44100, 44100);
        const oscillator = context.createOscillator();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(10000, context.currentTime);
        const compressor = context.createDynamicsCompressor();
        oscillator.connect(compressor);
        compressor.connect(context.destination);
        oscillator.start(0);
        context.startRendering().then(buffer => {
            const data = buffer.getChannelData(0);
            let sum = 0;
            for (let i = 4500; i < 5000; i++) sum += Math.abs(data[i]);
            document.getElementById('audioFp').textContent = 'AUD-' + sum.toString(16).replace('.', '').toUpperCase().slice(0, 10);
        });
    } catch (e) {
        document.getElementById('audioFp').textContent = 'محظور';
    }
}
getAudioFingerprint();

// --- 5. الشبكة و WebRTC (مصحح مع خادم بديل) ---
async function getNetworkInfo() {
    try {
        const res = await fetch('https://ipapi.co');
        if (!res.ok) throw new Error('فشل الطلب الأول');
        const data = await res.json();
        document.getElementById('ip').textContent = data.ip || 'غير متاح';
        document.getElementById('location').textContent = `${data.country_name || ''} - ${data.city || ''}`;
        document.getElementById('isp').textContent = data.org || 'غير متاح';
    } catch (e) {
        try {
            const res2 = await fetch('https://ipwho.is');
            const data2 = await res2.json();
            document.getElementById('ip').textContent = data2.ip || 'غير متاح';
            document.getElementById('location').textContent = `${data2.country || ''} - ${data2.city || ''}`;
            document.getElementById('isp').textContent = data2.connection?.isp || 'غير متاح';
        } catch (err) {
            document.getElementById('ip').textContent = 'محظور بواسطة مانع الإعلانات أو إعدادات المتصفح';
            document.getElementById('location').textContent = '-';
            document.getElementById('isp').textContent = '-';
        }
    }
}
getNetworkInfo();

function checkWebRTC() {
    try {
        const pc = new RTCPeerConnection({ iceServers: [] });
        pc.createDataChannel('');
        pc.createOffer().then(offer => pc.setLocalDescription(offer));
        const ips = new Set();
        pc.onicecandidate = (ice) => {
            if (!ice || !ice.candidate || !ice.candidate.candidate) {
                document.getElementById('webrtc').textContent = ips.size > 0 ? Array.from(ips).join(', ') : 'مخفي بواسطة المتصفح (mDNS)';
                return;
            }
            const parts = ice.candidate.candidate.split(' ');
            if (parts[4]) ips.add(parts[4]);
        };
    } catch (e) {
        document.getElementById('webrtc').textContent = 'غير مدعوم';
    }
}
checkWebRTC();

// --- 6. الأذونات التفاعلية وتصدير التقرير ---
function getGPS() {
    const gpsEl = document.getElementById('gps');
    if (!navigator.geolocation) { gpsEl.textContent = 'غير مدعوم'; return; }
    gpsEl.textContent = 'بانتظار موافقتك...';
    navigator.geolocation.getCurrentPosition(
        pos => { gpsEl.textContent = `خط العرض: ${pos.coords.latitude} | خط الطول: ${pos.coords.longitude}`; },
        () => { gpsEl.textContent = 'تم رفض الإذن'; }
    );
}

function checkMediaDevices() {
    const mediaEl = document.getElementById('mediaDevices');
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) { mediaEl.textContent = 'غير مدعوم'; return; }
    navigator.mediaDevices.enumerateDevices().then(devices => {
        const cams = devices.filter(d => d.kind === 'videoinput').length;
        const mics = devices.filter(d => d.kind === 'audioinput').length;
        const speakers = devices.filter(d => d.kind === 'audiooutput').length;
        mediaEl.textContent = `كاميرات: ${cams} | ميكروفونات: ${mics} | مخارج صوت: ${speakers}`;
    });
}

function exportReport() {
    let report = "=== تقرير الفحص الشامل للمتصفح والجهاز ===\n\n";
    document.querySelectorAll('table tr').forEach(row => {
        const cols = row.querySelectorAll('td');
        if (cols.length === 2) {
            report += `${cols[0].textContent} ${cols[1].textContent}\n`;
        }
    });
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'device-diagnostic-report.txt';
    link.click();
}
