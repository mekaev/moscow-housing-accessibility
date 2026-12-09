const map = window[config.map];
const buttons = Array.from(document.querySelectorAll('.places button'));
const panel = document.querySelector('.layers-box');
const body = panel.querySelector('.layers-body');
const allLayers = Object.values(config.groups).flat();
const small = window.matchMedia('(max-width: 720px)');
map.zoomControl.setPosition('bottomleft');
map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>');
panel.open = !small.matches;

function key(color, type) {
    const swatch = document.createElement('span');
    swatch.className = 'key ' + type;
    swatch.style.setProperty('--ink', color);
    return swatch;
}
function currentArea() {
    if (map.getZoom() < 13) return 'both';
    return map.distance(map.getCenter(), config.centers[0]) < map.distance(map.getCenter(), config.centers[1]) ? 'amur' : 'shagal';
}
function paintLayers() {
    const detail = map.getZoom() >= 13;
    map.getContainer().classList.toggle('city-view', !detail);
    for (const item of allLayers) {
        const layer = window[item.layer];
        if (detail && item.enabled) {
            if (!map.hasLayer(layer)) layer.addTo(map);
        } else if (map.hasLayer(layer)) map.removeLayer(layer);
    }
    for (const item of [...allLayers].sort((a,b) => a.order - b.order)) {
        const layer = window[item.layer];
        if (map.hasLayer(layer)) layer.bringToFront();
    }
}
function drawLegend(area) {
    body.replaceChildren();
    if (area === 'both') {
        const p = document.createElement('p');
        p.textContent = 'Приблизьте квартал, чтобы увидеть его корпуса и маршруты';
        body.append(p);
        return;
    }
    const title = document.createElement('h2');
    title.textContent = area === 'amur' ? 'Амурский парк' : 'Шагал';
    body.append(title);
    for (const item of [...config.groups[area]].sort((a,b) => b.order - a.order)) {
        const line = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = item.enabled;
        line.append(box, key(item.color, item.symbol), document.createTextNode(item.title));
        const values = document.createElement('div');
        values.className = 'subkey';
        for (const [color, text] of item.keys) {
            const row = document.createElement('div');
            row.append(key(color,item.symbol),document.createTextNode(text));
            values.append(row);
        }
        values.hidden = !item.enabled;
        box.addEventListener('change', () => {
            item.enabled = box.checked;
            values.hidden = !item.enabled;
            paintLayers();
        });
        body.append(line);
        if (item.keys.length) body.append(values);
    }
}
let previousArea;
function refresh() {
    const area = currentArea();
    if (area !== previousArea) {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.place === area)));
        drawLegend(area);
        paintLayers();
        previousArea = area;
    }
}
function showAmur() {
    if (small.matches) {
        map.fitBounds(config.amurFocus,{paddingTopLeft:[32,80],paddingBottomRight:[145,45],maxZoom:15,animate:false});
    } else {
        map.setView(config.amurCenter,15,{animate:false});
    }
}
for (const button of buttons) {
    button.addEventListener('click', () => {
        if (small.matches) panel.open = false;
        const place = button.dataset.place;
        if (place === 'amur') showAmur();
        else if (place === 'shagal') {
            const bounds = L.latLngBounds([]);
            config.shagalRoutes.forEach(id => bounds.extend(window[id].getBounds()));
            const side = !small.matches && panel.open ? panel.offsetWidth + 26 : 20;
            map.fitBounds(bounds,{paddingTopLeft:[32,75],paddingBottomRight:[side,45],maxZoom:15,animate:false});
        } else {
            map.fitBounds(config.centers,{paddingTopLeft:[60,70],paddingBottomRight:[75,50],maxZoom:12,animate:false});
        }
    });
}
if (small.matches) showAmur();
map.on('moveend',refresh);
refresh();
