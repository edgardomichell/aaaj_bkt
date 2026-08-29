import { useState, useEffect } from 'react';

// ⚠️ REEMPLAZÁ ESTA URL POR TU LINK REAL DE RENDER:
const API_URL = 'https://aaaj-backend.onrender.com';

export default function App() {
  const [step, setStep] = useState(1);
  const [tipoPartido, setTipoPartido] = useState('');
  const [condicion, setCondicion] = useState('');
  const [cantMayor, setCantMayor] = useState(0);
  const [cantJubilado, setCantJubilado] = useState(0);
  const [comprobante, setComprobante] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [ticketGuardado, setTicketGuardado] = useState({ nroTicket: '', fecha: '' });

  // Estados Admin
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const PRECIO_MAYOR = condicion === 'Visitante' ? 9000 : 8000;
  const PRECIO_JUBILADO = 2000;
  const total = (cantMayor * PRECIO_MAYOR) + (cantJubilado * PRECIO_JUBILADO);
  const totalEntradas = cantMayor + cantJubilado;

  const verificarPin = () => {
    if (pinInput === '1234') {
      setIsAdmin(true);
      setShowPinModal(false);
      setPinInput('');
    } else {
      alert('PIN Incorrecto');
    }
  };

  const enviarOrden = async () => {
    if (totalEntradas === 0) return alert('Seleccioná al menos una entrada.');
    if (!comprobante) return alert('Por favor adjuntá la foto del comprobante.');

    setCargando(true);
    const formData = new FormData();
    formData.append('tipoPartido', tipoPartido);
    formData.append('condicion', condicion);
    formData.append('cantMayor', cantMayor);
    formData.append('cantJubilado', cantJubilado);
    formData.append('total', total);
    formData.append('comprobante', comprobante);

    try {
      const res = await fetch(`${API_URL}/api/crear-transferencia`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        setTicketGuardado({
          nroTicket: data.nroTicket,
          fecha: data.fecha
        });
        setStep(6);
      }
    } catch (err) {
      alert('Error al conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  if (isAdmin) {
    return <PanelAdmin salir={() => setIsAdmin(false)} />;
  }

  return (
    <div style={styles.body}>
      <main style={styles.card}>
        <header style={styles.header}>
          <span style={styles.badge}>AAAJ BASKET</span>
          <h1 style={styles.title}>Argentinos Juniors</h1>
        </header>

        <div style={styles.content}>
          {step === 1 && (
            <div style={styles.stepBox}>
              <p style={styles.subtitle}>Venta Oficial de Entradas</p>
              <button style={styles.btnPrimary} onClick={() => setStep(2)}>Comprar Entradas</button>
            </div>
          )}

          {step === 2 && (
            <div style={styles.stepBox}>
              <h2 style={styles.stepTitle}>¿Este partido es de?</h2>
              {['Formativas', 'Flex', 'Mayores'].map((tipo) => (
                <button key={tipo} style={styles.btnOption} onClick={() => { setTipoPartido(tipo); setStep(3); }}>{tipo}</button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div style={styles.stepBox}>
              <h2 style={styles.stepTitle}>Usted es:</h2>
              <button style={styles.btnOption} onClick={() => { setCondicion('Local'); setStep(4); }}>Local</button>
              <button style={styles.btnOption} onClick={() => { setCondicion('Visitante'); setStep(4); }}>Visitante</button>
            </div>
          )}

          {step === 4 && (
            <div style={styles.stepBox}>
              <h2 style={styles.stepTitle}>Seleccionar Entradas</h2>
              <div style={styles.counterRow}>
                <div><strong>Mayor</strong><br/><span style={styles.itemPrice}>${PRECIO_MAYOR}</span></div>
                <div style={styles.counterControl}>
                  <button style={styles.btnQty} onClick={() => setCantMayor(Math.max(0, cantMayor - 1))}>-</button>
                  <span>{cantMayor}</span>
                  <button style={styles.btnQty} onClick={() => setCantMayor(cantMayor + 1)}>+</button>
                </div>
              </div>
              <div style={styles.counterRow}>
                <div><strong>Jubilado/a</strong><br/><span style={styles.itemPrice}>${PRECIO_JUBILADO}</span></div>
                <div style={styles.counterControl}>
                  <button style={styles.btnQty} onClick={() => setCantJubilado(Math.max(0, cantJubilado - 1))}>-</button>
                  <span>{cantJubilado}</span>
                  <button style={styles.btnQty} onClick={() => setCantJubilado(cantJubilado + 1)}>+</button>
                </div>
              </div>
              <div style={styles.totalBar}><span>Total:</span><strong>${total}</strong></div>
              <button style={styles.btnPrimary} disabled={totalEntradas === 0} onClick={() => setStep(5)}>Continuar al Pago</button>
            </div>
          )}

          {step === 5 && (
            <div style={styles.stepBox}>
              <h2 style={styles.stepTitle}>Pago por Transferencia</h2>
              <div style={styles.bankCard}>
                <p style={{ margin: 0, fontSize: '12px' }}>ALIAS MERCADO PAGO:</p>
                <strong style={{ fontSize: '18px' }}>basquetaaaj10</strong>
                <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Total: <strong>${total}</strong></p>
              </div>
              <input type="file" accept="image/*" onChange={(e) => setComprobante(e.target.files[0])} style={{ margin: '15px 0' }} />
              <button style={styles.btnSuccess} disabled={cargando} onClick={enviarOrden}>{cargando ? 'Enviando...' : 'Confirmar y Enviar'}</button>
            </div>
          )}

          {step === 6 && (
            <div style={styles.stepBox}>
              <div style={{ fontSize: '36px', color: 'green', margin: '0 auto' }}>✓</div>
              <h2 style={styles.stepTitle}>¡Comprobante Enviado!</h2>
              
              <div style={{ background: '#f5f5f7', padding: '15px', borderRadius: '12px', textAlign: 'left', margin: '10px 0' }}>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>N° de Ticket:</strong> <span style={{ color: '#da291c', fontWeight: 'bold' }}>{ticketGuardado.nroTicket}</span>
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Fecha y Hora:</strong> {ticketGuardado.fecha} hs
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Partido:</strong> {tipoPartido} ({condicion})
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Monto Total:</strong> ${total}
                </p>
              </div>

              <p style={{ color: '#666', fontSize: '13px', lineHeight: '1.4', margin: '5px 0' }}>
                Sacale una captura a esta pantalla para presentarla en el ingreso a la cancha.
              </p>

              <button style={styles.btnOption} onClick={() => window.location.reload()}>Volver al Inicio</button>
            </div>
          )}
        </div>

        <footer style={{ textAlign: 'center', padding: '10px', background: '#f5f5f5', borderTop: '1px solid #eee' }}>
          <span onClick={() => setShowPinModal(true)} style={{ color: '#aaa', fontSize: '11px', cursor: 'pointer' }}>
            ⚙ Acceso Control
          </span>
        </footer>
      </main>

      {showPinModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3>Ingrese PIN de Admin</h3>
            <input 
              type="password" 
              value={pinInput} 
              onChange={(e) => setPinInput(e.target.value)} 
              style={{ padding: '10px', width: '80%', margin: '10px 0', fontSize: '18px', textAlign: 'center' }} 
            />
            <div>
              <button onClick={verificarPin} style={{ ...styles.btnPrimary, padding: '8px 15px', marginRight: '5px' }}>Ingresar</button>
              <button onClick={() => setShowPinModal(false)} style={{ ...styles.btnOption, padding: '8px 15px' }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// PANEL ADMIN CON GASTOS Y ESTADÍSTICAS
function PanelAdmin({ salir }) {
  const [tab, setTab] = useState('ventas');
  const [ventas, setVentas] = useState([]);
  const [gastos, setGastos] = useState([]);
  
  const [catGasto, setCatGasto] = useState('Mesa');
  const [montoGasto, setMontoGasto] = useState('');
  const [descGasto, setDescGasto] = useState('');

  const cargarDatos = async () => {
    try {
      const resV = await fetch(`${API_URL}/api/admin/transacciones`);
      const dataV = await resV.json();
      setVentas(dataV);

      const resG = await fetch(`${API_URL}/api/admin/gastos`);
      const dataG = await resG.json();
      setGastos(dataG);
    } catch (err) {
      console.error('Error al cargar datos:', err);
    }
  };

  useEffect(() => { cargarDatos(); }, []);

  const aprobarVenta = async (id) => {
    await fetch(`${API_URL}/api/admin/aprobar/${id}`, { method: 'PUT' });
    cargarDatos();
  };

  const agregarGasto = async (e) => {
    e.preventDefault();
    if (!montoGasto) return;
    await fetch(`${API_URL}/api/admin/gastos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoria: catGasto, monto: Number(montoGasto), descripcion: descGasto })
    });
    setMontoGasto('');
    setDescGasto('');
    cargarDatos();
  };

  const totalVentasAnual = ventas.filter(v => v.estado === 'APROBADO').reduce((acc, v) => acc + v.monto_total, 0);
  const totalGastosAnual = gastos.reduce((acc, g) => acc + g.monto, 0);
  const saldoNetoAnual = totalVentasAnual - totalGastosAnual;

  const datosMeses = Array.from({ length: 12 }, (_, i) => {
    const nombreMes = new Date(2026, i, 1).toLocaleString('es-AR', { month: 'short' });
    const ventasMes = ventas.filter(v => v.estado === 'APROBADO' && new Date(v.fecha).getMonth() === i);
    const gastosMes = gastos.filter(g => new Date(g.fecha).getMonth() === i);

    const entTotal = ventasMes.reduce((acc, v) => acc + (v.cantMayor + v.cantJubilado), 0);
    const recTotal = ventasMes.reduce((acc, v) => acc + v.monto_total, 0);
    const gasTotal = gastosMes.reduce((acc, g) => acc + g.monto, 0);
    const neto = recTotal - gasTotal;

    return { mes: nombreMes, entradas: entTotal, ventas: recTotal, gastos: gasTotal, neto };
  });

  return (
    <div style={{ padding: '15px', background: '#f4f4f6', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ margin: 0, color: '#da291c' }}>Control AAAJ Basket</h2>
        <button onClick={salir} style={{ background: '#333', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px' }}>Cerrar Sesión</button>
      </div>

      <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
        {['ventas', 'gastos', 'estadisticas'].map((t) => (
          <button 
            key={t} 
            onClick={() => setTab(t)}
            style={{ 
              flex: 1, padding: '10px', textTransform: 'capitalize', border: 'none', borderRadius: '6px',
              background: tab === t ? '#da291c' : '#ddd', color: tab === t ? '#fff' : '#333', fontWeight: 'bold' 
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'ventas' && (
        <div>
          <h3>Registro de Entradas Vendidas</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', background: '#fff', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: '#222', color: '#fff' }}>
                  <th style={{ padding: '8px' }}>Ticket #</th>
                  <th>Fecha</th>
                  <th>Partido</th>
                  <th>Entradas</th>
                  <th>Monto</th>
                  <th>Comprobante</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map(v => (
                  <tr key={v.id} style={{ borderBottom: '1px solid #eee', textAlign: 'center' }}>
                    <td style={{ padding: '8px', fontWeight: 'bold' }}>TKT-{String(v.id).padStart(5, '0')}</td>
                    <td>{new Date(v.fecha).toLocaleDateString('es-AR')}</td>
                    <td>{v.tipoPartido} ({v.condicion})</td>
                    <td>M:{v.cantMayor} | J:{v.cantJubilado}</td>
                    <td>${v.monto_total}</td>
                    <td>
                      {v.comprobante_path ? (
                        <a href={`${API_URL}/${v.comprobante_path}`} target="_blank" rel="noreferrer" style={{ color: '#da291c', fontWeight: 'bold' }}>
                          Ver Foto
                        </a>
                      ) : 'Sin foto'}
                    </td>
                    <td style={{ color: v.estado === 'APROBADO' ? 'green' : 'orange', fontWeight: 'bold' }}>{v.estado}</td>
                    <td>
                      {v.estado !== 'APROBADO' && (
                        <button onClick={() => aprobarVenta(v.id)} style={{ background: 'green', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>
                          Aprobar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'gastos' && (
        <div>
          <h3>Cargar Nuevo Gasto</h3>
          <form onSubmit={agregarGasto} style={{ background: '#fff', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px' }}>Categoría:</label>
            <select value={catGasto} onChange={(e) => setCatGasto(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '10px' }}>
              <option value="Mesa">Mesa</option>
              <option value="Árbitros">Árbitros</option>
              <option value="Equipamiento">Equipamiento</option>
              <option value="Otros">Otros</option>
            </select>
            <label style={{ display: 'block', fontSize: '12px' }}>Monto ($):</label>
            <input type="number" value={montoGasto} onChange={(e) => setMontoGasto(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '10px' }} required />
            <label style={{ display: 'block', fontSize: '12px' }}>Descripción:</label>
            <input type="text" value={descGasto} onChange={(e) => setDescGasto(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
            <button type="submit" style={{ width: '100%', padding: '10px', background: '#2e7d32', color: '#fff', border: 'none', borderRadius: '6px' }}>Guardar Gasto</button>
          </form>

          <h3>Historial de Gastos</h3>
          <table style={{ width: '100%', background: '#fff', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ background: '#222', color: '#fff' }}>
                <th style={{ padding: '8px' }}>Fecha</th>
                <th>Categoría</th>
                <th>Detalle</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              {gastos.map(g => (
                <tr key={g.id} style={{ borderBottom: '1px solid #eee', textAlign: 'center' }}>
                  <td style={{ padding: '8px' }}>{new Date(g.fecha).toLocaleDateString('es-AR')}</td>
                  <td>{g.categoria}</td>
                  <td>{g.descripcion}</td>
                  <td style={{ color: 'red', fontWeight: 'bold' }}>-${g.monto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'estadisticas' && (
        <div>
          <div style={{ background: '#da291c', color: '#fff', padding: '15px', borderRadius: '12px', textAlign: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase' }}>Saldo Neto Anual</span>
            <h1 style={{ margin: '5px 0', fontSize: '28px' }}>${saldoNetoAnual}</h1>
            <p style={{ margin: 0, fontSize: '12px' }}>Ventas: ${totalVentasAnual} | Gastos: ${totalGastosAnual}</p>
          </div>

          <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 15px 0' }}>Entradas Vendidas por Mes</h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', height: '120px', gap: '8px', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>
              {datosMeses.map((m, idx) => (
                <div key={idx} style={{ flex: 1, textAlign: 'center' }}>
                  <div 
                    style={{ 
                      height: `${Math.min(m.entradas * 5, 100)}px`, 
                      background: '#da291c', 
                      borderRadius: '4px 4px 0 0',
                      minHeight: m.entradas > 0 ? '4px' : '0' 
                    }} 
                  />
                  <span style={{ fontSize: '10px', display: 'block', marginTop: '4px' }}>{m.mes}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', padding: '15px', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 15px 0' }}>Ventas (Verde) vs Gastos (Rojo) vs Neto (Azul)</h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', height: '140px', gap: '6px', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>
              {datosMeses.map((m, idx) => (
                <div key={idx} style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '2px' }}>
                  <div title={`Ventas: $${m.ventas}`} style={{ flex: 1, height: `${Math.min(m.ventas / 500, 100)}px`, background: 'green' }} />
                  <div title={`Gastos: $${m.gastos}`} style={{ flex: 1, height: `${Math.min(m.gastos / 500, 100)}px`, background: 'red' }} />
                  <div title={`Neto: $${m.neto}`} style={{ flex: 1, height: `${Math.min(Math.max(m.neto, 0) / 500, 100)}px`, background: 'blue' }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  body: { backgroundColor: '#121212', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px', fontFamily: 'sans-serif' },
  card: { width: '100%', maxWidth: '390px', backgroundColor: '#fff', borderRadius: '20px', overflow: 'hidden' },
  header: { backgroundColor: '#da291c', color: '#fff', padding: '24px 16px', textAlign: 'center' },
  badge: { fontSize: '11px', letterSpacing: '2px', fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '12px' },
  title: { margin: '8px 0 0 0', fontSize: '22px', fontWeight: '800' },
  content: { padding: '20px' },
  stepBox: { display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'center' },
  stepTitle: { fontSize: '18px', fontWeight: '700', color: '#222' },
  subtitle: { color: '#666', fontSize: '15px' },
  btnPrimary: { backgroundColor: '#da291c', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  btnSuccess: { backgroundColor: '#2e7d32', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold' },
  btnOption: { backgroundColor: '#f5f5f7', color: '#333', border: '1px solid #ddd', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: '600' },
  counterRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9f9f9', borderRadius: '10px' },
  itemPrice: { fontSize: '13px', color: '#da291c', fontWeight: 'bold' },
  counterControl: { display: 'flex', alignItems: 'center', gap: '10px' },
  btnQty: { width: '32px', height: '32px', borderRadius: '50%', border: 'none', backgroundColor: '#da291c', color: '#fff', fontSize: '18px' },
  totalBar: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px dashed #ccc' },
  bankCard: { backgroundColor: '#fdf2f2', border: '1px solid #f8d7da', borderRadius: '10px', padding: '12px' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  modalContent: { background: '#fff', padding: '20px', borderRadius: '10px', textAlign: 'center', width: '280px' }
};