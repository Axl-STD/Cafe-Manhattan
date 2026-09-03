import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit2,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/* =========================================================
   TIPOS
========================================================= */

type RolAdministrativo =
  | 'pedidos'
  | 'supervisor'
  | 'administrador';

interface Administrador {
  id: number;
  nombre: string;
  email: string;
  telefono?: string | null;
  rol: RolAdministrativo;
  activo: boolean;
  created_at?: string;
  permisos?: string[];
}

interface FormAdministrador {
  nombre: string;
  email: string;
  telefono: string;
  rol: RolAdministrativo;
  password: string;
}

interface Mensaje {
  tipo: 'success' | 'error';
  texto: string;
}

interface Confirmacion {
  abierto: boolean;
  admin: Administrador | null;
  nuevoEstado: boolean;
}

/* =========================================================
   CONSTANTES
========================================================= */

const FORM_INICIAL: FormAdministrador = {
  nombre: '',
  email: '',
  telefono: '',
  rol: 'pedidos',
  password: '',
};

const ROLES: Array<{
  value: RolAdministrativo;
  label: string;
  descripcion: string;
}> = [
  {
    value: 'pedidos',
    label: 'Pedidos',
    descripcion:
      'Consulta pedidos y actualiza su estado.',
  },
  {
    value: 'supervisor',
    label: 'Supervisor',
    descripcion:
      'Consulta productos, clientes, promociones y recompensas.',
  },
  {
    value: 'administrador',
    label: 'Administrador',
    descripcion:
      'Acceso completo al panel y gestión de usuarios administrativos.',
  },
];

/* =========================================================
   COMPONENTE
========================================================= */

export default function Administradores() {
  const { usuario, tienePermiso } = useAuth();

  const [administradores, setAdministradores] =
    useState<Administrador[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  const [busqueda, setBusqueda] =
    useState('');

  const [filtroRol, setFiltroRol] =
    useState<
      'todos' | RolAdministrativo
    >('todos');

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(null);

  const [
    modalFormulario,
    setModalFormulario,
  ] = useState(false);

  const [
    adminEditando,
    setAdminEditando,
  ] =
    useState<Administrador | null>(
      null
    );

  const [form, setForm] =
    useState<FormAdministrador>(
      FORM_INICIAL
    );

  const [
    modalPassword,
    setModalPassword,
  ] = useState(false);

  const [
    adminPassword,
    setAdminPassword,
  ] =
    useState<Administrador | null>(
      null
    );

  const [
    nuevaPassword,
    setNuevaPassword,
  ] = useState('');

  const [
    mostrarPassword,
    setMostrarPassword,
  ] = useState(false);

  const [
    confirmacion,
    setConfirmacion,
  ] = useState<Confirmacion>({
    abierto: false,
    admin: null,
    nuevoEstado: false,
  });

  const puedeGestionar =
    tienePermiso(
      'gestionar_admins'
    );

  /* =======================================================
     MENSAJES
  ======================================================= */

  const mostrarMensaje = (
    tipo: Mensaje['tipo'],
    texto: string
  ) => {
    setMensaje({
      tipo,
      texto,
    });
  };

  const cerrarMensaje = () => {
    setMensaje(null);
  };

  /* =======================================================
     CARGA
  ======================================================= */
  const [recargando, setRecargando] = useState(false);

  const cargarAdministradores =
    async () => {
      if (!puedeGestionar) {
        setCargando(false);
        return;
      }

      try {
        if (administradores.length === 0) {
          setCargando(true);
        }
        setRecargando(true);

        const { data } =
          await api.get(
            '/admin/admins'
          );

        setAdministradores(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err: any) {
        console.error(
          'Error cargando administradores:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'Error al cargar la lista de administradores.'
        );
      } finally {
        setCargando(false);
        setRecargando(false);
      }
    };

  useEffect(() => {
    void cargarAdministradores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puedeGestionar]);

  /* =======================================================
     FILTROS
  ======================================================= */

  const administradoresFiltrados =
    useMemo(() => {
      const texto = busqueda
        .trim()
        .toLowerCase();

      return administradores.filter(
        (admin) => {
          const coincideBusqueda =
            !texto ||
            admin.nombre
              ?.toLowerCase()
              .includes(texto) ||
            admin.email
              ?.toLowerCase()
              .includes(texto) ||
            admin.telefono
              ?.toLowerCase()
              .includes(texto);

          const coincideRol =
            filtroRol === 'todos' ||
            admin.rol === filtroRol;

          return (
            coincideBusqueda &&
            coincideRol
          );
        }
      );
    }, [
      administradores,
      busqueda,
      filtroRol,
    ]);

  const resumen = useMemo(
    () => ({
      total:
        administradores.length,

      activos:
        administradores.filter(
          (admin) => admin.activo
        ).length,

      supervisores:
        administradores.filter(
          (admin) =>
            admin.rol ===
            'supervisor'
        ).length,

      administradores:
        administradores.filter(
          (admin) =>
            admin.rol ===
            'administrador'
        ).length,
    }),
    [administradores]
  );

  /* =======================================================
     CREAR / EDITAR
  ======================================================= */

  const abrirNuevo = () => {
    setAdminEditando(null);

    setForm({
      ...FORM_INICIAL,
    });

    setMensaje(null);
    setMostrarPassword(false);
    setModalFormulario(true);
  };

  const abrirEditar = (
    admin: Administrador
  ) => {
    setAdminEditando(admin);

    setForm({
      nombre: admin.nombre || '',
      email: admin.email || '',
      telefono:
        admin.telefono || '',
      rol: admin.rol,
      password: '',
    });

    setMensaje(null);
    setMostrarPassword(false);
    setModalFormulario(true);
  };

  const cerrarFormulario = () => {
    if (guardando) {
      return;
    }

    setModalFormulario(false);
    setAdminEditando(null);

    setForm({
      ...FORM_INICIAL,
    });

    setMostrarPassword(false);
  };

  const guardarAdministrador =
    async (
      event: FormEvent
    ) => {
      event.preventDefault();

      if (!form.nombre.trim()) {
        mostrarMensaje(
          'error',
          'Debes ingresar el nombre.'
        );
        return;
      }

      if (!form.email.trim()) {
        mostrarMensaje(
          'error',
          'Debes ingresar el correo.'
        );
        return;
      }

      if (
        !adminEditando &&
        form.password.length < 8
      ) {
        mostrarMensaje(
          'error',
          'La contraseña debe tener al menos 8 caracteres.'
        );
        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        if (adminEditando) {
          await api.put(
            `/admin/admins/${adminEditando.id}`,
            {
              nombre:
                form.nombre.trim(),

              email:
                form.email.trim(),

              telefono:
                form.telefono.trim() ||
                null,

              rol: form.rol,
            }
          );

          setModalFormulario(
            false
          );

          setAdminEditando(null);

          setForm({
            ...FORM_INICIAL,
          });

          mostrarMensaje(
            'success',
            'Usuario administrativo actualizado correctamente.'
          );
        } else {
          await api.post(
            '/admin/admins',
            {
              nombre:
                form.nombre.trim(),

              email:
                form.email.trim(),

              telefono:
                form.telefono.trim() ||
                null,

              rol: form.rol,

              password:
                form.password,
            }
          );

          setModalFormulario(
            false
          );

          setForm({
            ...FORM_INICIAL,
          });

          mostrarMensaje(
            'success',
            'Usuario administrativo creado correctamente.'
          );
        }

        await cargarAdministradores();
      } catch (err: any) {
        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible guardar el usuario administrativo.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     CONTRASEÑA
  ======================================================= */

  const abrirPassword = (
    admin: Administrador
  ) => {
    setAdminPassword(admin);
    setNuevaPassword('');
    setMostrarPassword(false);
    setMensaje(null);
    setModalPassword(true);
  };

  const cerrarPassword = () => {
    if (guardando) {
      return;
    }

    setModalPassword(false);
    setAdminPassword(null);
    setNuevaPassword('');
    setMostrarPassword(false);
  };

  const guardarPassword =
    async (
      event: FormEvent
    ) => {
      event.preventDefault();

      if (!adminPassword) {
        return;
      }

      if (
        nuevaPassword.length < 8
      ) {
        mostrarMensaje(
          'error',
          'La contraseña debe tener al menos 8 caracteres.'
        );
        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        await api.patch(
          `/admin/admins/${adminPassword.id}/password`,
          {
            password:
              nuevaPassword,
          }
        );

        setModalPassword(false);
        setAdminPassword(null);
        setNuevaPassword('');
        setMostrarPassword(false);

        mostrarMensaje(
          'success',
          'Contraseña actualizada correctamente.'
        );
      } catch (err: any) {
        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible actualizar la contraseña.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     ACTIVAR / DESACTIVAR
  ======================================================= */

  const solicitarCambioEstado = (
    admin: Administrador
  ) => {
    if (
      usuario?.id === admin.id
    ) {
      mostrarMensaje(
        'error',
        'No puedes cambiar el estado de tu propia cuenta.'
      );

      return;
    }

    setConfirmacion({
      abierto: true,
      admin,
      nuevoEstado:
        !admin.activo,
    });
  };

  const cerrarConfirmacion =
    () => {
      if (guardando) {
        return;
      }

      setConfirmacion({
        abierto: false,
        admin: null,
        nuevoEstado: false,
      });
    };

  const confirmarCambioEstado =
    async () => {
      const admin =
        confirmacion.admin;

      if (!admin) {
        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        await api.patch(
          `/admin/admins/${admin.id}/estado`,
          {
            activo:
              confirmacion.nuevoEstado,
          }
        );

        const activando =
          confirmacion.nuevoEstado;

        setConfirmacion({
          abierto: false,
          admin: null,
          nuevoEstado: false,
        });

        await cargarAdministradores();

        mostrarMensaje(
          'success',
          activando
            ? 'Usuario administrativo reactivado correctamente.'
            : 'Usuario administrativo desactivado correctamente.'
        );
      } catch (err: any) {
        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible cambiar el estado del usuario.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     HELPERS
  ======================================================= */

  const fecha = (
    value?: string
  ) => {
    if (!value) {
      return 'Sin fecha';
    }

    const parsed =
      new Date(value);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return 'Sin fecha';
    }

    return parsed.toLocaleDateString(
      'es-GT',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    );
  };

  /* =======================================================
     SIN PERMISO
  ======================================================= */

  if (!puedeGestionar) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={22}
            className="mt-0.5 flex-shrink-0 text-red-500"
          />

          <div>
            <h2 className="font-display text-lg font-semibold text-red-900">
              Acceso restringido
            </h2>

            <p className="mt-1 text-sm text-red-700">
              Tu cuenta no tiene
              permiso para administrar
              usuarios administrativos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-coffee-600">
            Administración
          </p>

          <h1 className="font-display text-3xl font-bold tracking-tight text-gray-950">
            Usuarios administrativos
          </h1>
        </div>

        <button
          type="button"
          onClick={abrirNuevo}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-coffee-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-coffee-700"
        >
          <Plus size={18} />
          Nuevo usuario
        </button>
      </div>

      {/* MENSAJE */}

      {mensaje && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            mensaje.tipo ===
            'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {mensaje.tipo ===
          'success' ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 flex-shrink-0"
            />
          ) : (
            <AlertCircle
              size={20}
              className="mt-0.5 flex-shrink-0"
            />
          )}

          <p className="flex-1 text-sm font-medium">
            {mensaje.texto}
          </p>

          <button
            type="button"
            onClick={cerrarMensaje}
            className="rounded-lg p-1 transition-colors hover:bg-black/5"
            aria-label="Cerrar mensaje"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* RESUMEN */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <ResumenCard
          titulo="Total"
          valor={resumen.total}
          icono={Users}
          destacado={true}
        />

        <ResumenCard
          titulo="Activos"
          valor={resumen.activos}
          icono={CheckCircle2}
        />

        <ResumenCard
          titulo="Supervisores"
          valor={
            resumen.supervisores
          }
          icono={UserCog}
        />

        <ResumenCard
          titulo="Administradores"
          valor={
            resumen.administradores
          }
          icono={ShieldCheck}
        />
      </div>

      {/* TABLA */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(event) =>
                setBusqueda(
                  event.target.value
                )
              }
              placeholder="Buscar por nombre, correo o teléfono..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-coffee-300 focus:bg-white focus:ring-2 focus:ring-coffee-500/10"
            />
          </div>

          <select
            value={filtroRol}
            onChange={(event) =>
              setFiltroRol(
                event.target
                  .value as
                  | 'todos'
                  | RolAdministrativo
              )
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-coffee-300"
          >
            <option value="todos">
              Todos los roles
            </option>

            <option value="pedidos">
              Pedidos
            </option>

            <option value="supervisor">
              Supervisor
            </option>

            <option value="administrador">
              Administrador
            </option>
          </select>

          <button
            type="button"
            onClick={() =>
              void cargarAdministradores()
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            <RefreshCw
              size={16}
              className={
                cargando
                  ? 'animate-spin'
                  : ''
              }
            />

            Actualizar
          </button>
        </div>

        {cargando ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-6 py-4 font-semibold">Usuario</th>
                  <th className="px-6 py-4 font-semibold">Rol</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold">Registro</th>
                  <th className="px-6 py-4 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-gray-200/70" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 rounded bg-gray-200/70" />
                          <div className="h-3 w-40 rounded bg-gray-100" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><div className="h-6 w-20 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-4 text-right"><div className="ml-auto h-8 w-20 rounded-xl bg-gray-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : administradoresFiltrados.length ===
          0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
              <ShieldCheck
                size={24}
              />
            </div>

            <h3 className="font-display font-semibold text-gray-900">
              No encontramos usuarios
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-400">
              No existen usuarios
              administrativos que
              coincidan con los filtros
              actuales.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Usuario
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Rol
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Estado
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Registro
                  </th>

                  <th className="px-6 py-4 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {administradoresFiltrados.map(
                  (admin) => {
                    const esMismoUsuario =
                      usuario?.id ===
                      admin.id;

                    return (
                      <tr
                        key={
                          admin.id
                        }
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-coffee-50 font-display font-bold uppercase text-coffee-700">
                              {admin.nombre
                                ?.charAt(
                                  0
                                )
                                .toUpperCase() ||
                                'A'}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-semibold text-gray-900">
                                  {
                                    admin.nombre
                                  }
                                </p>

                                {esMismoUsuario && (
                                  <span className="rounded-full bg-coffee-100/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-coffee-800">
                                    Tú
                                  </span>
                                )}
                              </div>

                              <p className="mt-0.5 truncate text-sm text-gray-500">
                                {
                                  admin.email
                                }
                              </p>

                              {admin.telefono && (
                                <p className="mt-0.5 text-xs text-gray-400">
                                  {
                                    admin.telefono
                                  }
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <RolBadge
                            rol={
                              admin.rol
                            }
                          />
                        </td>

                        <td className="px-6 py-4">
                          {admin.activo ? (
                            <span className="inline-flex items-center rounded-full border border-coffee-200 bg-coffee-50 px-2.5 py-1 text-xs font-semibold text-coffee-800">
                              Activo
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                              Inactivo
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-500">
                          {fecha(
                            admin.created_at
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <AccionButton
                              titulo="Editar usuario"
                              onClick={() =>
                                abrirEditar(
                                  admin
                                )
                              }
                              icono={
                                Edit2
                              }
                            />

                            <AccionButton
                              titulo="Cambiar contraseña"
                              onClick={() =>
                                abrirPassword(
                                  admin
                                )
                              }
                              icono={
                                KeyRound
                              }
                            />

                            <AccionButton
                              titulo={
                                esMismoUsuario
                                  ? 'No puedes cambiar tu propio estado'
                                  : admin.activo
                                    ? 'Desactivar usuario'
                                    : 'Reactivar usuario'
                              }
                              onClick={() =>
                                solicitarCambioEstado(
                                  admin
                                )
                              }
                              icono={
                                admin.activo
                                  ? ShieldOff
                                  : ShieldCheck
                              }
                              disabled={
                                esMismoUsuario
                              }
                              peligro={
                                admin.activo
                              }
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MODAL CREAR / EDITAR */}

      {modalFormulario && (
        <Modal
          titulo={
            adminEditando
              ? 'Editar usuario administrativo'
              : 'Nuevo usuario administrativo'
          }
          descripcion={
            adminEditando
              ? 'Actualiza los datos y el rol del usuario.'
              : 'Registra una nueva cuenta para el panel administrativo.'
          }
          onClose={
            cerrarFormulario
          }
        >
          <form
            onSubmit={
              guardarAdministrador
            }
            className="space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                label="Nombre"
                required
              >
                <input
                  type="text"
                  value={
                    form.nombre
                  }
                  onChange={(
                    event
                  ) =>
                    setForm({
                      ...form,
                      nombre:
                        event.target
                          .value,
                    })
                  }
                  className="admin-input"
                  placeholder="Nombre completo"
                  required
                />
              </Campo>

              <Campo label="Teléfono">
                <input
                  type="text"
                  value={
                    form.telefono
                  }
                  onChange={(
                    event
                  ) =>
                    setForm({
                      ...form,
                      telefono:
                        event.target
                          .value,
                    })
                  }
                  className="admin-input"
                  placeholder="Opcional"
                />
              </Campo>
            </div>

            <Campo
              label="Correo electrónico"
              required
            >
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({
                    ...form,
                    email:
                      event.target
                        .value,
                  })
                }
                className="admin-input"
                placeholder="correo@cafemanhattan.com"
                required
              />
            </Campo>

            <Campo
              label="Rol"
              required
            >
              <div className="grid gap-3 sm:grid-cols-3">
                {ROLES.map(
                  (rol) => {
                    const seleccionado =
                      form.rol ===
                      rol.value;

                    const bloqueado =
                      adminEditando?.id ===
                        usuario?.id &&
                      rol.value !==
                        usuario?.rol;

                    return (
                      <button
                        key={
                          rol.value
                        }
                        type="button"
                        disabled={
                          bloqueado
                        }
                        onClick={() =>
                          setForm({
                            ...form,
                            rol: rol.value,
                          })
                        }
                        className={`relative rounded-xl border p-3 text-left transition-all ${
                          seleccionado
                            ? 'border-coffee-500 bg-coffee-50 ring-2 ring-coffee-500/10'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        } ${
                          bloqueado
                            ? 'cursor-not-allowed opacity-40'
                            : ''
                        }`}
                      >
                        {seleccionado && (
                          <Check
                            size={
                              15
                            }
                            className="absolute right-2.5 top-2.5 text-coffee-600"
                          />
                        )}

                        <p className="pr-5 text-sm font-semibold text-gray-900">
                          {
                            rol.label
                          }
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-gray-400">
                          {
                            rol.descripcion
                          }
                        </p>
                      </button>
                    );
                  }
                )}
              </div>
            </Campo>

            {!adminEditando && (
              <Campo
                label="Contraseña inicial"
                required
                ayuda="Mínimo 8 caracteres."
              >
                <div className="relative">
                  <input
                    type={
                      mostrarPassword
                        ? 'text'
                        : 'password'
                    }
                    value={
                      form.password
                    }
                    onChange={(
                      event
                    ) =>
                      setForm({
                        ...form,
                        password:
                          event.target
                            .value,
                      })
                    }
                    minLength={8}
                    className="admin-input pr-11"
                    placeholder="Contraseña"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMostrarPassword(
                        (prev) =>
                          !prev
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-700"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {mostrarPassword ? (
                      <EyeOff
                        size={18}
                      />
                    ) : (
                      <Eye
                        size={18}
                      />
                    )}
                  </button>
                </div>
              </Campo>
            )}

            <ModalActions
              guardando={
                guardando
              }
              onCancel={
                cerrarFormulario
              }
              submitLabel={
                adminEditando
                  ? 'Guardar cambios'
                  : 'Crear usuario'
              }
            />
          </form>
        </Modal>
      )}

      {/* MODAL CONTRASEÑA */}

      {modalPassword &&
        adminPassword && (
          <Modal
            titulo="Cambiar contraseña"
            descripcion={`Define una nueva contraseña para ${adminPassword.nombre}.`}
            onClose={
              cerrarPassword
            }
          >
            <form
              onSubmit={
                guardarPassword
              }
              className="space-y-5"
            >
              <Campo
                label="Nueva contraseña"
                required
                ayuda="Debe contener al menos 8 caracteres."
              >
                <div className="relative">
                  <input
                    type={
                      mostrarPassword
                        ? 'text'
                        : 'password'
                    }
                    value={
                      nuevaPassword
                    }
                    onChange={(
                      event
                    ) =>
                      setNuevaPassword(
                        event.target
                          .value
                      )
                    }
                    minLength={8}
                    className="admin-input pr-11"
                    placeholder="Nueva contraseña"
                    autoFocus
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMostrarPassword(
                        (prev) =>
                          !prev
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-700"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {mostrarPassword ? (
                      <EyeOff
                        size={18}
                      />
                    ) : (
                      <Eye
                        size={18}
                      />
                    )}
                  </button>
                </div>
              </Campo>

              <ModalActions
                guardando={
                  guardando
                }
                onCancel={
                  cerrarPassword
                }
                submitLabel="Actualizar contraseña"
              />
            </form>
          </Modal>
        )}

      {/* CONFIRMACIÓN */}

      {confirmacion.abierto &&
        confirmacion.admin && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
                  confirmacion.nuevoEstado
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-500'
                }`}
              >
                {confirmacion.nuevoEstado ? (
                  <ShieldCheck
                    size={23}
                  />
                ) : (
                  <ShieldOff
                    size={23}
                  />
                )}
              </div>

              <h3 className="font-display text-xl font-semibold text-gray-950">
                {confirmacion.nuevoEstado
                  ? 'Reactivar usuario'
                  : 'Desactivar usuario'}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {confirmacion.nuevoEstado
                  ? `¿Deseas reactivar la cuenta de ${confirmacion.admin.nombre}?`
                  : `¿Deseas desactivar la cuenta de ${confirmacion.admin.nombre}? No podrá iniciar sesión mientras permanezca inactiva.`}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={
                    guardando
                  }
                  onClick={
                    cerrarConfirmacion
                  }
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  disabled={
                    guardando
                  }
                  onClick={() =>
                    void confirmarCambioEstado()
                  }
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                    confirmacion.nuevoEstado
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {guardando
                    ? 'Procesando...'
                    : confirmacion.nuevoEstado
                      ? 'Reactivar'
                      : 'Desactivar'}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

/* =========================================================
   COMPONENTES AUXILIARES
========================================================= */

function ResumenCard({
  titulo,
  valor,
  icono: Icon,
  destacado = false,
}: {
  titulo: string;
  valor: number;
  icono: LucideIcon;
  destacado?: boolean;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl p-5 transition-all shadow-sm ${
        destacado
          ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
          : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
            destacado
              ? 'bg-white/10 text-white'
              : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
          }`}
        >
          <Icon size={18} />
        </div>

        <span
          className={`text-xs font-semibold uppercase tracking-wider ${
            destacado ? 'text-coffee-300' : 'text-gray-400'
          }`}
        >
          {titulo}
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <p
          className={`font-display text-3xl font-bold tracking-tight ${
            destacado ? 'text-white' : 'text-gray-900'
          }`}
        >
          {valor}
        </p>
      </div>
    </div>
  );
}

function RolBadge({
  rol,
}: {
  rol: RolAdministrativo;
}) {
  const estilos: Record<
    RolAdministrativo,
    string
  > = {
    pedidos:
      'border-blue-200 bg-blue-50 text-blue-700',

    supervisor:
      'border-amber-200 bg-amber-50 text-amber-700',

    administrador:
      'border-coffee-200 bg-coffee-50 text-coffee-700',
  };

  const nombres: Record<
    RolAdministrativo,
    string
  > = {
    pedidos: 'Pedidos',
    supervisor: 'Supervisor',
    administrador:
      'Administrador',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${estilos[rol]}`}
    >
      {nombres[rol]}
    </span>
  );
}

function AccionButton({
  titulo,
  onClick,
  icono: Icon,
  peligro = false,
  disabled = false,
}: {
  titulo: string;
  onClick: () => void;
  icono: LucideIcon;
  peligro?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={titulo}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all disabled:cursor-not-allowed disabled:opacity-35 ${
        peligro
          ? 'border-red-200 text-red-500 hover:bg-red-50'
          : 'border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon size={16} />
    </button>
  );
}

function Campo({
  label,
  required = false,
  ayuda,
  children,
}: {
  label: string;
  required?: boolean;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </span>

      {children}

      {ayuda && (
        <span className="mt-1.5 block text-xs text-gray-400">
          {ayuda}
        </span>
      )}
    </label>
  );
}

function Modal({
  titulo,
  descripcion,
  onClose,
  children,
}: {
  titulo: string;
  descripcion?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div className="admin-scrollbar max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-gray-950">
              {titulo}
            </h2>

            {descripcion && (
              <p className="mt-1 text-sm text-gray-500">
                {descripcion}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label="Cerrar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalActions({
  guardando,
  onCancel,
  submitLabel,
}: {
  guardando: boolean;
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
      <button
        type="button"
        disabled={guardando}
        onClick={onCancel}
        className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={guardando}
        className="inline-flex items-center gap-2 rounded-xl bg-coffee-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coffee-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {guardando && (
          <RefreshCw
            size={15}
            className="animate-spin"
          />
        )}

        {guardando
          ? 'Guardando...'
          : submitLabel}
      </button>
    </div>
  );
}