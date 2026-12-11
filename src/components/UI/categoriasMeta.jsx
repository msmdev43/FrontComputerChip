import { categoryKey } from '../../utils/productUtils';

export const CATEGORIAS_META = {
  procesador: {
    icono: '🧠',
    descripcion:
      'Tu procesador es la pieza central del rendimiento de los programas. ' +
      'Para saber si un procesador es potente lo que tenés que medir es la ' +
      'frecuencia, el ancho de bus, la memoria caché y los núcleos e hilos de procesamiento.',
  },
  motherboard: {
    icono: '🔌',
    descripcion:
      'La mother conecta todos los componentes y define el socket del CPU y el tipo de RAM.',
  },
  ram: {
    icono: '💾',
    descripcion:
      'La memoria RAM define cuántos programas podés tener abiertos al mismo tiempo.',
  },
  'placa de video': {
    icono: '🎮',
    descripcion:
      'La placa de video define el rendimiento en juegos y tareas gráficas.',
  },
  gpu: {
    icono: '🎮',
    descripcion: 'La placa de video define el rendimiento en juegos.',
  },
  almacenamiento: {
    icono: '💿',
    descripcion:
      'El almacenamiento define la velocidad de carga y cuántos archivos podés guardar.',
  },
  fuente: {
    icono: '⚡',
    descripcion:
      'La fuente debe cubrir el consumo total de tu equipo con margen de sobra.',
  },
  gabinete: {
    icono: '📦',
    descripcion:
      'El gabinete debe ser compatible con el tamaño de tu mother y GPU.',
  },
  cooler: {
    icono: '❄️',
    descripcion: 'La refrigeración mantiene tu CPU a temperatura segura.',
  },
  refrigeracion: {
    icono: '❄️',
    descripcion: 'La refrigeración mantiene tus componentes fríos.',
  },
};


const familias = {
  gabinete: ['gabinete', 'gabinetes', 'gabinetes gamer', 'gabinete gamer', 'chasis', 'case', 'cases'],
  motherboard: ['motherboard', 'motherboards', 'mother', 'mothers', 'placa madre', 'placas madre', 'placa base', 'placa matriz', 'placas madres', 'motherboards amd', 'motherboards intel', 'mothers amd', 'mothers intel'],
  procesador: ['procesador', 'procesadores', 'cpu', 'cpus', 'microprocesador', 'microprocesadores', 'procesadores amd', 'procesadores intel'],
  ram: ['ram', 'memoria ram', 'memorias para pc', 'memoria para pc', 'ram ddr4', 'ram ddr5', 'memorias ddr4', 'memorias ddr5'],
  gpu: ['gpu', 'gpus', 'placa de video', 'placas de video', 'placas de video dedicadas', 'tarjeta grafica', 'placas graficas', 'placa grafica'],
  fuente: ['fuente', 'fuentes', 'fuente de poder', 'fuentes de poder', 'fuente de alimentacion', 'fuentes de alimentacion', 'psu'],
  almacenamiento: ['almacenamiento', 'discos', 'discos duros', 'discos rigidos', 'discos solidos', 'discos ssd', 'discos hdd', 'discos m.2', 'discos nvme', 'ssd', 'hdd', 'nvme'],
  cooler: ['cooler', 'coolers', 'refrigeracion', 'refrigeracion liquida', 'coolers de cpu', 'disipadores'],
};
const familiaPorNombre = new Map(
  Object.entries(familias).flatMap(([familia, nombres]) => nombres.map(nombre => [nombre, familia]))
);

export const getFamiliaArmado = nombre => familiaPorNombre.get(categoryKey(nombre));

export const getCategoriaMeta = nombre =>
  CATEGORIAS_META[categoryKey(nombre)] || CATEGORIAS_META[getFamiliaArmado(nombre)] ||
  { icono: '📦', descripcion: '' };
