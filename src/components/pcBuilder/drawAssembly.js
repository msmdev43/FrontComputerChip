// Vista lateral abierta. X recorre el chasis, Y es la altura y Z entra al gabinete.
export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 260;
const project = ([x, y, z]) => [59 + x + .62 * z, 48 + .13 * x + y - .37 * z];

function face(ctx, vertices, fill, stroke) {
  ctx.beginPath();
  vertices.forEach((point, index) => {
    const [x, y] = project(point);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function side(ctx, z, detail) {
  const [x, y] = project([0, 0, z]);
  ctx.save();
  ctx.transform(1, .13, 0, 1, x, y);
  detail();
  ctx.restore();
}

const metal = ['#334151', '#8292a1', '#1a2636'];
const graphite = ['#202e3b', '#536473', '#131e2c'];
function box(ctx, x, y, z, width, height, depth, colors = metal) {
  const right = x + width, bottom = y + height, back = z + depth;
  face(ctx, [[x,y,z],[right,y,z],[right,y,back],[x,y,back]], colors[1]);
  face(ctx, [[right,y,z],[right,bottom,z],[right,bottom,back],[right,y,back]], colors[2]);
  face(ctx, [[x,y,z],[right,y,z],[right,bottom,z],[x,bottom,z]], colors[0]);
}

function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function disc(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function fan(ctx, x, y, radius, accent) {
  ctx.save();
  ctx.translate(x, y);
  disc(ctx, 0, 0, radius, '#0a121c');
  disc(ctx, 0, 0, radius * .92, accent);
  disc(ctx, 0, 0, radius * .83, '#263543');
  const finish = ctx.createRadialGradient(0, 0, radius * .18, 0, 0, radius);
  finish.addColorStop(0, '#4c6677');
  finish.addColorStop(.7, '#96aab4');
  finish.addColorStop(1, '#566d7a');
  ctx.fillStyle = finish;
  for (let blade = 0; blade < 7; blade++) {
    ctx.beginPath();
    ctx.moveTo(0, -radius * .18);
    ctx.quadraticCurveTo(radius * .42, -radius * .40, radius * .45, -radius * .67);
    ctx.quadraticCurveTo(-radius * .08, -radius, -radius * .16, -radius * .22);
    ctx.fill();
    ctx.rotate(2 * Math.PI / 7);
  }
  disc(ctx, 0, 0, radius * .26, '#162632');
  disc(ctx, 0, 0, radius * .12, accent);
  ctx.restore();
}

function guide(ctx) {
  ctx.save();
  ctx.lineWidth = 1.15;
  ctx.setLineDash([4, 4]);
  face(ctx, [[0,0,0],[194,0,0],[194,166,0],[0,166,0]], '#7eacbd0b', '#6f94a8');
  face(ctx, [[0,0,0],[0,0,66],[194,0,66],[194,0,0]], null, '#527180');
  face(ctx, [[194,0,0],[194,0,66],[194,166,66],[194,166,0]], null, '#527180');
  ctx.restore();
}

function chassis(ctx, powered) {
  box(ctx, 3, 161, 9, 18, 12, 35, graphite);
  box(ctx, 166, 161, 9, 18, 12, 35, graphite);
  box(ctx, 0, 0, 60, 194, 166, 6, ['#24313c','#748a99','#17232d']);
  side(ctx, 60, () => {
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 4; col++) disc(ctx, 14 + col * 43, 14 + row * 32, 1.6, '#71808a');
    }
    for (let i = 0; i < 3; i++) rect(ctx, 157, 20 + i * 40, 13, 22, '#101c28');
  });
  box(ctx, 0, 160, 0, 194, 6, 60);
  box(ctx, 0, 0, 0, 194, 5, 66);
  for (let i = 0; i < 29; i++) {
    const x = 14 + 5 * i;
    face(ctx, [[x,0,14],[x+2,0,14],[x+2,0,51],[x,0,51]], '#40515e');
  }
  face(ctx, [[173,0,19],[179,0,19],[179,0,26],[173,0,26]], '#90e3d1');
  box(ctx, 0, 5, 0, 4, 155, 3);
  box(ctx, 182, 4, 0, 12, 157, 65, ['#314452','#536876','#23313c']);
  // Los ventiladores frontales se ven en el plano perpendicular al lateral.
  const [x, y] = project([194, 0, 0]);
  ctx.save();
  ctx.transform(.62, -.37, 0, 1, x, y);
  for (const center of [33, 82, 131]) {
    if (powered) {
      ctx.shadowBlur = 5;
      ctx.shadowColor = '#6feece';
    }
    fan(ctx, 32, center, 22, powered ? '#8df4db' : '#788c94');
    ctx.shadowBlur = 0;
  }
  for (let i = 5; i < 63; i += 5) rect(ctx, i, 6, 1.6, 148, '#1d2c38a6');
  ctx.restore();
}

function board(ctx) {
  box(ctx, 9, 12, 51, 136, 110, 4, ['#28534f','#7faaa2','#183a3c']);
  side(ctx, 51, () => {
    ctx.strokeStyle = '#52857c';
    ctx.lineWidth = .8;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(18+i*3, 105); ctx.lineTo(18+i*3, 83-i*2);
      ctx.lineTo(31+i*3, 70-i*2); ctx.lineTo(75+i*3, 70-i*2); ctx.stroke();
    }
    for (const x of [14,139]) for (const y of [17,117]) disc(ctx, x, y, 1.9, '#c2d2b4');
    rect(ctx, 53, 35, 31, 28, '#aebdbd');
    rect(ctx, 57, 39, 23, 20, '#4c5b63');
    for (let x = 0; x < 4; x++) rect(ctx, 99+x*6, 22, 3.5, 52, '#141f27');
    for (const y of [87,101]) rect(ctx, 25, y, 62, 3.5, '#c7cebe');
  });
  box(ctx, 11, 19, 43, 19, 49, 8);
  box(ctx, 40, 17, 45, 48, 10, 6, graphite);
  box(ctx, 105, 87, 45, 26, 19, 6);
}

function cpu(ctx) {
  box(ctx, 54, 35, 44, 28, 26, 5, ['#c8d2ce','#f1f4df','#9aa9a3']);
  side(ctx, 44, () => {
    rect(ctx, 59, 42, 18, 2, '#68797c');
    rect(ctx, 62, 47, 12, 1, '#869797');
    rect(ctx, 56, 57, 3, 2, '#e7bc6c');
  });
}

function ram(ctx) {
  for (const x of [100,112]) {
    box(ctx, x, 20, 39, 7, 52, 10, ['#454264','#baa3ff','#4d5074']);
    side(ctx, 39, () => {
      rect(ctx, x+1, 22, 2, 47, '#bba1ed');
      for (let i = 0; i < 5; i++) rect(ctx, x+3, 24+i*9, 4, 4, '#242b3a');
    });
  }
}

function graphics(ctx) {
  box(ctx, 10, 83, 6, 142, 29, 35, ['#303f50','#7f929e','#1d2d3d']);
  for (let i=0; i<28; i++) {
    const x = 22 + 4.4*i;
    face(ctx, [[x,83,10],[x+1.3,83,10],[x+1.3,83,30],[x,83,30]], '#4e626f');
  }
  side(ctx, 6, () => {
    rect(ctx, 14, 85, 132, 2, '#c4a8fa');
    for (const x of [34, 78, 122]) fan(ctx, x, 99, 12.1, '#9ca8c9');
    rect(ctx, 146, 89, 2, 19, '#9ba8b3');
    for (const x of [14,147]) for (const y of [89,109]) disc(ctx, x, y, 1, '#8e9fae');
  });
}

function cooler(ctx) {
  box(ctx, 48, 29, 26, 37, 36, 15, ['#889aa7','#c6d1cd','#677a83']);
  side(ctx, 26, () => {
    for (let i = 0; i < 10; i++) rect(ctx, 49, 31+i*3.3, 35, 1, '#415460');
    fan(ctx, 66.5, 47, 15.6, '#e7b57d');
  });
}

function power(ctx) {
  side(ctx, 29, () => {
    for (let i=0; i<4; i++) {
      ctx.beginPath();
      ctx.moveTo(82, 137+i*2.3);
      ctx.bezierCurveTo(107, 140+i*3, 108+i*2, 136, 117+i*2, 110);
      ctx.strokeStyle = i % 2 ? '#51606b' : '#121d28';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  });
  box(ctx, 7, 128, 5, 79, 31, 42, graphite);
  side(ctx, 5, () => {
    rect(ctx, 12, 133, 44, 19, '#414f5c');
    rect(ctx, 15, 136, 25, 3, '#ced6dc');
    rect(ctx, 15, 142, 18, 1.5, '#90a0ab');
    for (let x=62; x<80; x+=3.6) rect(ctx, x, 134, 1.6, 17, '#768792');
  });
}

function drive(ctx) {
  box(ctx, 122, 127, 34, 43, 24, 6, ['#667582','#a3b4bb','#3a4b59']);
  side(ctx, 34, () => {
    rect(ctx, 126, 131, 34, 15, '#263746');
    rect(ctx, 130, 135, 18, 2, '#a7d8d4');
    rect(ctx, 130, 140, 12, 1, '#8ea3b0');
  });
}

// Orden del fondo hacia el lateral abierto para respetar las oclusiones.
export const assemblyLayers = {
  guide, gabinete: chassis, motherboard: board, procesador: cpu, ram,
  almacenamiento: drive, cooler, fuente: power, gpu: graphics
};
