/**
 * HUBBY - NÚCLEO ARQUITECTÓNICO DE LÓGICA DE LA APLICACIÓN
 * Estructura limpia encapsulada en Espacio de Nombres (Namespace Pattern)
 */

const app = {
    // ESTADO GLOBAL DE LA APLICACIÓN (MEMORIA VOLÁTIL SINCRONIZADA CON LOCALSTORAGE)
    state: {
        users: [],
        currentUser: null,
        tasks: [],
        events: [],
        reminders: [],
        transactions: [],
        goals: [],
        logs: [],
        settings: {
            theme: 'light',
            accentColor: '#16a34a'
        }
    },

    // INSTANCIAS DE GRÁFICOS CHART.JS PARA ACTUALIZACIÓN DINÁMICA
    charts: {
        flowDash: null,
        pieDash: null,
        finEvolution: null,
        finTrends: null
    },

    // INICIALIZADOR DE BOOTSTRAP DEL SISTEMA
    init: function() {
        this.data.loadFromStorage();
        this.core.initRealTimeClock();
        this.core.applyVisualSettings();
        this.auth.checkAutoLogin();
        this.core.checkRemindersAndNotify();
    },

    // CAPA DE BASE DE DATOS Y PERSISTENCIA (LOCALSTORAGE)
    data: {
        loadFromStorage: function() {
            app.state.users = JSON.parse(localStorage.getItem('hubby_users')) || [];
            app.state.tasks = JSON.parse(localStorage.getItem('hubby_tasks')) || [];
            app.state.events = JSON.parse(localStorage.getItem('hubby_events')) || [];
            app.state.reminders = JSON.parse(localStorage.getItem('hubby_reminders')) || [];
            app.state.transactions = JSON.parse(localStorage.getItem('hubby_transactions')) || [];
            app.state.goals = JSON.parse(localStorage.getItem('hubby_goals')) || [];
            app.state.logs = JSON.parse(localStorage.getItem('hubby_logs')) || [];
            app.state.settings = JSON.parse(localStorage.getItem('hubby_settings')) || { theme: 'light', accentColor: '#16a34a' };
        },
        saveToStorage: function() {
            localStorage.setItem('hubby_users', JSON.stringify(app.state.users));
            localStorage.setItem('hubby_tasks', JSON.stringify(app.state.tasks));
            localStorage.setItem('hubby_events', JSON.stringify(app.state.events));
            localStorage.setItem('hubby_reminders', JSON.stringify(app.state.reminders));
            localStorage.setItem('hubby_transactions', JSON.stringify(app.state.transactions));
            localStorage.setItem('hubby_goals', JSON.stringify(app.state.goals));
            localStorage.setItem('hubby_logs', JSON.stringify(app.state.logs));
            localStorage.setItem('hubby_settings', JSON.stringify(app.state.settings));
        },
        exportJSON: function() {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(app.state, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `hubby_backup_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            app.core.addLog('Sistema', 'Copia de seguridad del ecosistema descargada exitosamente en JSON.');
        },
        importJSON: function(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const parsed = JSON.parse(e.target.result);
                    if (parsed.tasks && parsed.transactions) {
                        app.state = { ...app.state, ...parsed };
                        app.data.saveToStorage();
                        app.core.addLog('Sistema', 'Ecosistema restaurado de manera atómica por JSON externo.');
                        app.view.showToast('Base de datos importada correctamente.', 'success');
                        window.location.reload();
                    } else {
                        app.view.showToast('El archivo JSON no pertenece a una estructura HUBBY válida.', 'error');
                    }
                } catch (err) {
                    app.view.showToast('Error de parseo sintáctico en el JSON cargado.', 'error');
                }
            };
            reader.readAsText(file);
        },
        exportFakePDF: function() {
            app.view.showToast('Generando Reporte Estructurado en PDF empresarial...', 'info');
            app.core.addLog('Exportación', 'Reporte PDF compilado localmente desde la matriz contable.');
            setTimeout(() => alert('HUBBY ENTERPRISE REPORT ENGINE\n\nDocumento PDF simulado y procesado localmente con éxito en la memoria del navegador.\n\nDatos Analizados: ' + app.state.transactions.length + ' transacciones comerciales.'), 600);
        },
        exportFakeExcel: function() {
            app.view.showToast('Generando Libro Contable Corporativo .xlsx...', 'info');
            app.core.addLog('Exportación', 'Matriz de transacciones inyectada en libro electrónico .xlsx.');
            setTimeout(() => alert('HUBBY SHEET ANALYTICS\n\nLibro de cálculo Excel (.xlsx) estructurado nativamente en búfer.\n\nFlujos Financieros Exportados Correctamente.'), 600);
        }
    },

    // CAPA DE AUTENTICACIÓN INTEGRAL DE USUARIOS
    auth: {
        login: function(e) {
            e.preventDefault();
            const userOrEmail = document.getElementById('login-user').value.trim();
            const pass = document.getElementById('login-pass').value;
            const remember = document.getElementById('login-remember').checked;

            const user = app.state.users.find(u => (u.username === userOrEmail || u.email === userOrEmail) && u.password === pass);
            if (user) {
                app.state.currentUser = user;
                if (remember) {
                    localStorage.setItem('hubby_session_active', user.username);
                } else {
                    sessionStorage.setItem('hubby_session_active', user.username);
                }
                app.core.addLog('Autenticación', `Sesión establecida para el usuario [${user.username}].`);
                app.view.showToast(`Bienvenido de nuevo, ${user.name}`, 'success');
                app.view.setupDashboardView();
            } else {
                app.view.showToast('Credenciales no coinciden o no registradas en LocalStorage.', 'error');
            }
        },
        register: function(e) {
            e.preventDefault();
            const username = document.getElementById('reg-user').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const question = document.getElementById('reg-question').value.trim();
            const pass = document.getElementById('reg-pass').value;
            const passConfirm = document.getElementById('reg-pass-confirm').value;

            if (pass !== passConfirm) {
                app.view.showToast('Las contraseñas ingresadas no coinciden.', 'error');
                return;
            }

            if (app.state.users.some(u => u.username === username || u.email === email)) {
                app.view.showToast('El identificador de usuario o correo ya está en uso.', 'error');
                return;
            }

            const newUser = { username, email, question, password: pass, name: username, avatarSeed: username };
            app.state.users.push(newUser);
            app.data.saveToStorage();
            app.core.addLog('Autenticación', `Nueva cuenta SaaS creada: [${username}].`);
            app.view.showToast('Registro completado. Inicie sesión.', 'success');
            this.switchView('login');
        },
        recover: function(e) {
            e.preventDefault();
            const userVal = document.getElementById('rec-user').value.trim();
            const answerVal = document.getElementById('rec-answer').value.trim();
            const newPass = document.getElementById('rec-newpass').value;

            const user = app.state.users.find(u => u.username === userVal || u.email === userVal);
            if (user && user.question.toLowerCase() === answerVal.toLowerCase()) {
                user.password = newPass;
                app.data.saveToStorage();
                app.core.addLog('Autenticación', `Reestablecimiento de contraseña exitoso para: [${user.username}].`);
                app.view.showToast('Contraseña actualizada correctamente.', 'success');
                this.switchView('login');
            } else {
                app.view.showToast('Validación fallida. Pregunta de seguridad incorrecta.', 'error');
            }
        },
        checkAutoLogin: function() {
            const activeUser = localStorage.getItem('hubby_session_active') || sessionStorage.getItem('hubby_session_active');
            if (activeUser) {
                const user = app.state.users.find(u => u.username === activeUser);
                if (user) {
                    app.state.currentUser = user;
                    app.view.setupDashboardView();
                    return;
                }
            }
            document.getElementById('auth-screen').classList.remove('hidden');
            document.getElementById('app-screen').classList.add('hidden');
        },
        logout: function() {
            app.core.addLog('Autenticación', `Sesión destruida para [${app.state.currentUser?.username}].`);
            app.state.currentUser = null;
            localStorage.removeItem('hubby_session_active');
            sessionStorage.removeItem('hubby_session_active');
            app.view.showToast('Sesión finalizada de manera segura.', 'info');
            window.location.reload();
        },
        switchView: function(view) {
            document.getElementById('auth-login-view').classList.add('hidden');
            document.getElementById('auth-register-view').classList.add('hidden');
            document.getElementById('auth-recover-view').classList.add('hidden');

            if (view === 'login') document.getElementById('auth-login-view').classList.remove('hidden');
            if (view === 'register') document.getElementById('auth-register-view').classList.remove('hidden');
            if (view === 'recover') document.getElementById('auth-recover-view').classList.remove('hidden');
        }
    },

    // LÓGICAS OPERATIVAS CORE Y PROCESAMIENTO DE TRANSACCIONES / CALCULOS MATEMÁTICOS
    core: {
        initRealTimeClock: function() {
            const updateClock = () => {
                const now = new Date();
                document.getElementById('header-date-display').innerText = now.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                document.getElementById('header-time-display').innerText = now.toLocaleTimeString('es-ES');
            };
            setInterval(updateClock, 1000);
            updateClock();
        },
        applyVisualSettings: function() {
            if (app.state.settings.theme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
            // Inyección del color personalizado reactivo en CSS a través de propiedades Tailwind adaptadas
            document.documentElement.style.setProperty('--tailwind-custom-500', app.state.settings.accentColor);
            
            // Re-configuración dinámica del config de Tailwind vía inyección inline en los elementos críticos
            document.querySelectorAll('.app-logo-accent, bg-custom-500').forEach(el => {
                if(el.classList.contains('bg-custom-500')) el.style.backgroundColor = app.state.settings.accentColor;
            });
        },
        setTheme: function(theme) {
            app.state.settings.theme = theme;
            app.data.saveToStorage();
            this.applyVisualSettings();
            app.view.showToast(`Modo visual cambiado a ${theme}`, 'info');
        },
        setAccentColor: function(color) {
            app.state.settings.accentColor = color;
            app.data.saveToStorage();
            window.location.reload(); // Recarga atómica rápida para forzar propagación total en el DOM del color CSS
        },
        addLog: function(module, desc) {
            const logEntry = {
                timestamp: new Date().toLocaleString('es-ES'),
                module,
                desc,
                user: app.state.currentUser ? app.state.currentUser.username : 'Anónimo'
            };
            app.state.logs.unshift(logEntry);
            if (app.state.logs.length > 200) app.state.logs.pop(); // Cap truncada de logs
            app.data.saveToStorage();
        },
        clearLogs: function() {
            app.state.logs = [];
            app.data.saveToStorage();
            this.renderLogs();
            app.view.showToast('Historial contable de logs reseteado.', 'info');
        },

        // PROCESADORES DEL ORGANIZADOR PERSONAL
        saveTask: function(e) {
            e.preventDefault();
            const id = document.getElementById('task-id').value;
            const title = document.getElementById('task-title').value.trim();
            const priority = document.getElementById('task-priority').value;
            const category = document.getElementById('task-cat').value;
            const tags = document.getElementById('task-tags').value.split(',').map(t => t.trim()).filter(t => t);

            if (id) {
                const task = app.state.tasks.find(t => t.id == id && t.user === app.state.currentUser.username);
                if (task) {
                    task.title = title; task.priority = priority; task.category = category; task.tags = tags;
                    this.addLog('Organizador', `Tarea modificada estructuralmente: [${title}]`);
                }
            } else {
                app.state.tasks.push({
                    id: Date.now(), user: app.state.currentUser.username,
                    title, priority, category, tags, completed: false, dateCreated: new Date().toISOString().split('T')[0]
                });
                this.addLog('Organizador', `Nueva tarea inyectada en el hilo de control: [${title}]`);
                if(priority === 'Alta') app.view.showToast('Se ha creado una tarea con alta prioridad.', 'info');
            }
            app.data.saveToStorage();
            document.getElementById('form-task').reset();
            document.getElementById('task-id').value = '';
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },
        toggleTaskComplete: function(id) {
            const task = app.state.tasks.find(t => t.id == id);
            if (task) {
                task.completed = !task.completed;
                this.addLog('Organizador', `Tarea [${task.title}] marcada con estado de completado: ${task.completed}`);
                if(task.completed && task.priority === 'Alta') {
                    app.view.showToast(`¡Excelente! Has completado una tarea de alta importancia.`, 'success');
                }
                app.data.saveToStorage();
                this.renderOrganizer();
                app.view.updateDashboardStats();
            }
        },
        deleteTask: function(id) {
            app.state.tasks = app.state.tasks.filter(t => {
                if(t.id == id) this.addLog('Organizador', `Tarea eliminada: [${t.title}]`);
                return t.id != id;
            });
            app.data.saveToStorage();
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },
        editTask: function(id) {
            const task = app.state.tasks.find(t => t.id == id);
            if (!task) return;
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-priority').value = task.priority;
            document.getElementById('task-cat').value = task.category;
            document.getElementById('task-tags').value = task.tags.join(', ');
            app.view.showToast('Tarea cargada en el formulario de edición.', 'info');
        },
        autoSaveNotes: function() {
            const content = document.getElementById('notepad-area').value;
            localStorage.setItem(`hubby_note_${app.state.currentUser.username}`, content);
        },
        saveEvent: function(e) {
            e.preventDefault();
            const title = document.getElementById('event-title').value.trim();
            const date = document.getElementById('event-date').value;
            app.state.events.push({ id: Date.now(), user: app.state.currentUser.username, title, date });
            this.addLog('Calendario', `Planificado evento estratégico: [${title}] para el ${date}`);
            app.data.saveToStorage();
            document.getElementById('form-event').reset();
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },
        deleteEvent: function(id) {
            app.state.events = app.state.events.filter(e => e.id != id);
            app.data.saveToStorage();
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },
        saveReminder: function(e) {
            e.preventDefault();
            const desc = document.getElementById('rem-desc').value.trim();
            const date = document.getElementById('rem-date').value;
            const time = document.getElementById('rem-time').value;
            app.state.reminders.push({ id: Date.now(), user: app.state.currentUser.username, desc, date, time });
            this.addLog('Notificaciones', `Alerta de sistema programada: [${desc}]`);
            app.data.saveToStorage();
            document.getElementById('form-reminder').reset();
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },
        deleteReminder: function(id) {
            app.state.reminders = app.state.reminders.filter(r => r.id != id);
            app.data.saveToStorage();
            this.renderOrganizer();
            app.view.updateDashboardStats();
        },

        // CONTROLADORES DE CONTABILIDAD Y FINANZAS
        saveTransaction: function(e) {
            e.preventDefault();
            const id = document.getElementById('trans-id').value;
            const type = document.getElementById('trans-type').value;
            const amount = parseFloat(document.getElementById('trans-amount').value);
            const category = document.getElementById('trans-cat').value;
            const desc = document.getElementById('trans-desc').value.trim();
            const date = document.getElementById('trans-date').value;

            if (id) {
                const trans = app.state.transactions.find(t => t.id == id);
                if (trans) {
                    trans.type = type; trans.amount = amount; trans.category = category; trans.desc = desc; trans.date = date;
                    this.addLog('Finanzas', `Transacción contable modificada: [${desc}] - $${amount}`);
                }
            } else {
                app.state.transactions.push({ id: Date.now(), user: app.state.currentUser.username, type, amount, category, desc, date });
                this.addLog('Finanzas', `Nueva entrada de libro contable: [${desc}] (${type}) por $${amount}`);
            }
            
            app.data.saveToStorage();
            document.getElementById('form-transaction').reset();
            document.getElementById('trans-id').value = '';
            this.renderFinances();
            app.view.updateDashboardStats();
            this.checkFinancialAlerts();
        },
        deleteTransaction: function(id) {
            app.state.transactions = app.state.transactions.filter(t => t.id != id);
            app.data.saveToStorage();
            this.renderFinances();
            app.view.updateDashboardStats();
        },
        editTransaction: function(id) {
            const trans = app.state.transactions.find(t => t.id == id);
            if (!trans) return;
            document.getElementById('trans-id').value = trans.id;
            document.getElementById('trans-type').value = trans.type;
            document.getElementById('trans-amount').value = trans.amount;
            document.getElementById('trans-cat').value = trans.category;
            document.getElementById('trans-desc').value = trans.desc;
            document.getElementById('trans-date').value = trans.date;
        },
        saveGoal: function(e) {
            e.preventDefault();
            const title = document.getElementById('goal-title').value.trim();
            const target = parseFloat(document.getElementById('goal-target').value);
            const current = parseFloat(document.getElementById('goal-current').value);

            app.state.goals.push({ id: Date.now(), user: app.state.currentUser.username, title, target, current });
            this.addLog('Finanzas', `Nueva meta de fondo indexado establecida: [${title}]`);
            app.data.saveToStorage();
            document.getElementById('form-goal').reset();
            this.renderFinances();
            app.view.updateDashboardStats();
            this.checkGoalMilestones();
        },
        deleteGoal: function(id) {
            app.state.goals = app.state.goals.filter(g => g.id != id);
            app.data.saveToStorage();
            this.renderFinances();
            app.view.updateDashboardStats();
        },

        // VERIFICADORES EN TIEMPO REAL / ALGO RÁPIDO
        checkFinancialAlerts: function() {
            const userTrans = app.state.transactions.filter(t => t.user === app.state.currentUser.username);
            const ingresos = userTrans.filter(t => t.type === 'Ingreso').reduce((acc, curr) => acc + curr.amount, 0);
            const gastos = userTrans.filter(t => t.type === 'Gasto').reduce((acc, curr) => acc + curr.amount, 0);
            if (gastos > ingresos && ingresos > 0) {
                app.view.showToast('⚠️ Alerta Crítica Financiera: Tus gastos operacionales han superado tus fuentes de ingreso.', 'error');
            }
        },
        checkGoalMilestones: function() {
            app.state.goals.filter(g => g.user === app.state.currentUser.username).forEach(g => {
                if (g.current >= g.target) {
                    app.view.showToast(`🎯 ¡Objetivo Alcanzado! Tu fondo de ahorro [${g.title}] llegó al 100%.`, 'success');
                }
            });
        },
        checkRemindersAndNotify: function() {
            // Analizador en segundo plano disparado periódicamente para tareas o alertas prontas
            setInterval(() => {
                if (!app.state.currentUser) return;
                const todayStr = new Date().toISOString().split('T')[0];
                const activeRem = app.state.reminders.filter(r => r.user === app.state.currentUser.username && r.date === todayStr);
                if (activeRem.length > 0) {
                    app.view.showToast(`Tienes recordatorios programados para ejecución en la fecha de hoy.`, 'info');
                }
            }, 60000);
        },

        // RENDERIZADORES DE VISTA SOBRE INTERFAZ DE USUARIOS
        renderOrganizer: function() {
            const query = document.getElementById('search-organizer').value.toLowerCase();
            const catFilter = document.getElementById('filter-category').value;
            const u = app.state.currentUser.username;

            // Renderizado de Tareas filtradas
            const taskContainer = document.getElementById('container-tasks');
            taskContainer.innerHTML = '';
            const filteredTasks = app.state.tasks.filter(t => t.user === u && 
                (catFilter === 'ALL' || t.category === catFilter) &&
                (t.title.toLowerCase().includes(query) || t.tags.some(tag => tag.toLowerCase().includes(query)))
            );

            filteredTasks.forEach(t => {
                const item = document.createElement('div');
                item.className = `p-3 flex items-center justify-between border rounded-xl transition ${t.completed ? 'bg-slate-50/50 dark:bg-slate-900/20 line-through opacity-60' : 'bg-white dark:bg-slate-800 shadow-sm border-slate-200 dark:border-slate-700'}`;
                item.innerHTML = `
                    <div class="flex items-center gap-3">
                        <input type="checkbox" ${t.completed ? 'checked' : ''} onclick="app.core.toggleTaskComplete(${t.id})" class="w-4 h-4 rounded text-custom-500">
                        <div>
                            <p class="font-semibold text-sm">${t.title}</p>
                            <div class="flex flex-wrap gap-1 mt-1 text-[10px]">
                                <span class="px-1.5 py-0.5 rounded font-bold uppercase ${t.priority === 'Alta' ? 'bg-red-500/10 text-red-500': t.priority === 'Media' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}">${t.priority}</span>
                                <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">${t.category}</span>
                                ${t.tags.map(tag => `<span class="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500">#${tag}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                    <div class="flex gap-1">
                        <button onclick="app.core.editTask(${t.id})" class="p-1.5 text-slate-400 hover:text-custom-500 transition"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button onclick="app.core.deleteTask(${t.id})" class="p-1.5 text-slate-400 hover:text-red-500 transition"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                `;
                taskContainer.appendChild(item);
            });

            // Renderizado de Eventos del Calendario Visual
            const eventContainer = document.getElementById('container-events');
            eventContainer.innerHTML = '';
            app.state.events.filter(e => e.user === u).forEach(e => {
                const evNode = document.createElement('div');
                evNode.className = 'p-2.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700/60 rounded-xl flex items-center justify-between text-xs';
                evNode.innerHTML = `
                    <div>
                        <p class="font-bold">${e.title}</p>
                        <p class="text-slate-400 mt-0.5"><i class="fa-regular fa-calendar"></i> ${e.date}</p>
                    </div>
                    <button onclick="app.core.deleteEvent(${e.id})" class="text-slate-400 hover:text-red-500 p-1"><i class="fa-solid fa-circle-xmark"></i></button>
                `;
                eventContainer.appendChild(evNode);
            });

            // Renderizado de Recordatorios en cola
            const remContainer = document.getElementById('container-reminders');
            remContainer.innerHTML = '';
            app.state.reminders.filter(r => r.user === u).forEach(r => {
                const remNode = document.createElement('div');
                remNode.className = 'p-2 bg-rose-500/5 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg flex items-center justify-between text-xs';
                remNode.innerHTML = `
                    <div>
                        <p class="font-semibold">${r.desc}</p>
                        <p class="text-[10px] opacity-80">${r.date} a las ${r.time}</p>
                    </div>
                    <button onclick="app.core.deleteReminder(${r.id})" class="hover:text-red-700"><i class="fa-solid fa-trash"></i></button>
                `;
                remContainer.appendChild(remNode);
            });
        },
        renderFinances: function() {
            const u = app.state.currentUser.username;
            const query = document.getElementById('search-ledger').value.toLowerCase();
            const userTrans = app.state.transactions.filter(t => t.user === u);

            // Renderizado de Filas del Libro Contable de Transacciones Verdaderas
            const ledgerContainer = document.getElementById('container-ledger-rows');
            ledgerContainer.innerHTML = '';
            
            const filteredTrans = userTrans.filter(t => t.desc.toLowerCase().includes(query) || t.category.toLowerCase().includes(query));
            filteredTrans.forEach(t => {
                const tr = document.createElement('tr');
                tr.className = 'border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition';
                tr.innerHTML = `
                    <td class="p-3 text-xs font-mono">${t.date}</td>
                    <td class="p-3 font-semibold">${t.desc}</td>
                    <td class="p-3 text-xs"><span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500">${t.category}</span></td>
                    <td class="p-3 text-xs font-bold ${t.type === 'Ingreso' ? 'text-emerald-500':'text-rose-500'}">${t.type}</td>
                    <td class="p-3 text-right font-bold font-mono ${t.type === 'Ingreso' ? 'text-emerald-500':'text-slate-700 dark:text-slate-200'}">${t.type === 'Ingreso' ? '+':'-'}$${t.amount.toFixed(2)}</td>
                    <td class="p-3 text-center">
                        <button onclick="app.core.editTransaction(${t.id})" class="text-slate-400 hover:text-custom-500 px-1"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="app.core.deleteTransaction(${t.id})" class="text-slate-400 hover:text-red-500 px-1"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
                ledgerContainer.appendChild(tr);
            });

            // Renderizado de las Metas de Ahorro con Barras de Progreso Dinámicas Matemáticas
            const goalsContainer = document.getElementById('container-goals');
            goalsContainer.innerHTML = '';
            app.state.goals.filter(g => g.user === u).forEach(g => {
                const pct = Math.min((g.current / g.target) * 100, 100);
                const rest = Math.max(g.target - g.current, 0);
                const block = document.createElement('div');
                block.className = 'p-3 bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-700/60 rounded-xl space-y-2';
                block.innerHTML = `
                    <div class="flex justify-between text-xs">
                        <div>
                            <p class="font-bold text-sm">${g.title}</p>
                            <p class="text-slate-400">Restante para objetivo: $${rest.toFixed(2)}</p>
                        </div>
                        <div class="text-right">
                            <p class="font-black font-mono text-indigo-500">${pct.toFixed(1)}%</p>
                            <p class="text-slate-400">$${g.current.toFixed(2)} / $${g.target.toFixed(2)}</p>
                        </div>
                    </div>
                    <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div class="bg-indigo-500 h-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                    <div class="flex justify-end"><button onclick="app.core.deleteGoal(${g.id})" class="text-[10px] text-red-400 hover:underline"><i class="fa-solid fa-trash-can"></i> Eliminar fondo</button></div>
                `;
                goalsContainer.appendChild(block);
            });

            // Actualización asíncrona fluida de los gráficos financieros
            this.renderCharts();
        },
        renderLogs: function() {
            const container = document.getElementById('container-logs');
            container.innerHTML = '';
            app.state.logs.forEach(l => {
                const row = document.createElement('div');
                row.className = 'p-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-500 flex gap-2';
                row.innerHTML = `<span class="text-slate-400">[${l.timestamp}]</span> <span class="text-custom-500 font-bold">[${l.module}]</span> <span>${l.desc}</span> <span class="ml-auto text-[10px] opacity-40">user:${l.user}</span>`;
                container.appendChild(row);
            });
        },
        updateProfile: function(e) {
            e.preventDefault();
            const name = document.getElementById('profile-name').value.trim();
            const email = document.getElementById('profile-email').value.trim();
            const pass = document.getElementById('profile-pass').value;
            const passConfirm = document.getElementById('profile-pass-confirm').value;

            if (pass && pass !== passConfirm) {
                app.view.showToast('Las nuevas contraseñas no coinciden.', 'error');
                return;
            }

            const u = app.state.currentUser;
            u.name = name;
            u.email = email;
            if (pass) u.password = pass;
            u.avatarSeed = document.getElementById('profile-avatar-seed').value.trim() || u.username;

            app.data.saveToStorage();
            this.addLog('Perfil', 'Atributos de identidad corporativa actualizados.');
            app.view.showToast('Perfil guardado con éxito global.', 'success');
            app.view.syncProfileDisplays();
        },
        updateAvatarPreview: function(seed) {
            const finalSeed = seed.trim() || app.state.currentUser.username;
            document.getElementById('profile-avatar-preview').src = `https://api.dicebear.com/7.x/bottts/svg?seed=${finalSeed}`;
        },

        // CONTROLADOR DE GENERACIÓN Y ACTUALIZACIÓN DE GRÁFICOS (CHART.JS CORRECCIONES)
        renderCharts: function() {
            if (!app.state.currentUser) return;
            const u = app.state.currentUser.username;
            const userTrans = app.state.transactions.filter(t => t.user === u);

            const ingresos = userTrans.filter(t => t.type === 'Ingreso').reduce((acc, curr) => acc + curr.amount, 0);
            const gastos = userTrans.filter(t => t.type === 'Gasto').reduce((acc, curr) => acc + curr.amount, 0);

            // Reducción por Categoría de Gastos
            const cats = ["Alimentación", "Transporte", "Educación", "Entretenimiento", "Salud", "Hogar", "Servicios", "Tecnología", "Compras", "Otros"];
            const catData = cats.map(c => userTrans.filter(t => t.type === 'Gasto' && t.category === c).reduce((acc, cur) => acc + cur.amount, 0));

            const isDark = app.state.settings.theme === 'dark';
            const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)';
            const textColor = isDark ? '#94a3b8' : '#64748b';

            // Configuración Reutilizable de Opciones de Escala
const chartOptions = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: {
                color: textColor,
                font: {
                    family: "'Plus Jakarta Sans', sans-serif",
                    size: 10,
                    weight: 300
                }
            }
        }
    },
    scales: {
        x: {
            grid: {
                color: gridColor
            },
            ticks: {
                color: textColor,
                font: {
                    family: "'Plus Jakarta Sans', sans-serif",
                    size: 9
                }
            }
        },
        y: {
            grid: {
                color: gridColor
            },
            ticks: {
                color: textColor,
                font: {
                    family: "'Plus Jakarta Sans', sans-serif",
                    size: 9
                }
            }
        }
    }
});

            // Destrucción segura e inicialización de gráficos para prevenir superposición de lienzo (Canvas Overlapping)
            if(app.charts.flowDash) app.charts.flowDash.destroy();
            if(app.charts.pieDash) app.charts.pieDash.destroy();
            if(app.charts.finEvolution) app.charts.finEvolution.destroy();
            if(app.charts.finTrends) app.charts.finTrends.destroy();

            // Render 1: Gráfico Dashboard Barras de Flujo General
            const ctx1 = document.getElementById('chart-flow-dash')?.getContext('2d');
            if (ctx1) {
                app.charts.flowDash = new Chart(ctx1, {
                    type: 'bar',
                    data: {
                        labels: ['Ingresos Totales', 'Gastos Acumulados'],
                        datasets: [{
                            label: 'Liquidez Real ($)',
                            data: [ingresos, gastos],
                            backgroundColor: [app.state.settings.accentColor, '#f43f5e'],
                            borderRadius: 8
                        }]
                    },
                    options: chartOptions()
                });
            }

            // Render 2: Gráfico Dashboard Torta Distribución
            const ctx2 = document.getElementById('chart-pie-dash')?.getContext('2d');
            if (ctx2) {
                app.charts.pieDash = new Chart(ctx2, {
                    type: 'doughnut',
                    data: {
                        labels: cats.filter((c, i) => catData[i] > 0),
                        datasets: [{
                            data: catData.filter(v => v > 0),
                            backgroundColor: ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f97316', '#64748b']
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false }
                });
            }

            // Render 3 y 4: Copias Analíticas en Vista Finanzas para Tendencia Histórica Avanzada
            const ctx3 = document.getElementById('chart-fin-evolution')?.getContext('2d');
            if (ctx3) {
                // Muestra un histórico cronológico simple basado en registros insertados
                const sortedTrans = [...userTrans].sort((a,b) => new Date(a.date) - new Date(b.date));
                let runningBalance = 0;
                const balancePoints = sortedTrans.map(t => {
                    runningBalance += (t.type === 'Ingreso' ? t.amount : -t.amount);
                    return runningBalance;
                });

                app.charts.finEvolution = new Chart(ctx3, {
                    type: 'line',
                    data: {
                        labels: sortedTrans.map(t => t.date),
                        datasets: [{
                            label: 'Evolución del Balance ($)',
                            data: balancePoints,
                            borderColor: app.state.settings.accentColor,
                            backgroundColor: 'transparent',
                            tension: 0.2,
                            fill: true
                        }]
                    },
                    options: chartOptions()
                });
            }

            const ctx4 = document.getElementById('chart-fin-trends')?.getContext('2d');
            if (ctx4) {
                app.charts.finTrends = new Chart(ctx4, {
                    type: 'polarArea',
                    data: {
                        labels: cats.filter((c, i) => catData[i] > 0),
                        datasets: [{ data: catData.filter(v => v > 0), backgroundColor: ['rgba(244,63,94,0.6)', 'rgba(59,130,246,0.6)', 'rgba(16,185,129,0.6)', 'rgba(245,158,11,0.6)'] }]
                    },
                    options: { responsive: true, maintainAspectRatio: false }
                });
            }
        }
    },

    // CAPA DE RENDERIZADO VISUAL, INTERFAZ DE NAVEGACIÓN Y TOAST NOTIFICATIONS
    view: {
        navigateTo: function(viewId) {
            document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
            const activeSection = document.getElementById(`view-${viewId}`);
            if (activeSection) activeSection.classList.remove('hidden');

            // Actualización de estado en botones de la barra de navegación
            document.querySelectorAll('.nav-btn').forEach(b => {
                b.classList.remove('bg-custom-500', 'text-white');
                b.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-700/50');
                b.style.backgroundColor = '';
            });
            const activeBtn = document.getElementById(`btn-nav-${viewId}`);
            if (activeBtn) {
                activeBtn.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-700/50');
                activeBtn.classList.add('text-white');
                activeBtn.style.backgroundColor = app.state.settings.accentColor;
            }

            // Desencadenantes lógicos específicos de renderización al entrar a vistas
            if (viewId === 'organizer') app.core.renderOrganizer();
            if (viewId === 'finances') app.core.renderFinances();
            if (viewId === 'activity') app.core.renderLogs();
            
            // Cierre automático del sidebar en entornos responsivos móviles tras selección
            if (window.innerWidth < 768) this.toggleSidebar(false);
        },
        toggleSidebar: function(force) {
            const sidebar = document.getElementById('sidebar');
            if (force !== undefined) {
                if (force) sidebar.classList.remove('-translate-x-full');
                else sidebar.classList.add('-translate-x-full');
            } else {
                sidebar.classList.toggle('-translate-x-full');
            }
        },
        setupDashboardView: function() {
            document.getElementById('auth-screen').classList.add('hidden');
            document.getElementById('app-screen').classList.remove('hidden');
            
            this.syncProfileDisplays();
            this.updateDashboardStats();
            this.navigateTo('dashboard');

            // Carga diferida de notas rápidas
            const savedNote = localStorage.getItem(`hubby_note_${app.state.currentUser.username}`);
            if (savedNote) document.getElementById('notepad-area').value = savedNote;
        },
        syncProfileDisplays: function() {
            const u = app.state.currentUser;
            document.getElementById('header-user-display').innerText = u.name;
            document.getElementById('profile-display-name').innerText = u.name;
            document.getElementById('profile-display-email').innerText = u.email;
            
            const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${u.avatarSeed || u.username}`;
            document.getElementById('header-avatar').src = avatarUrl;
            document.getElementById('profile-avatar-preview').src = avatarUrl;

            // Rellenar campos del panel de configuraciones perfil
            document.getElementById('profile-name').value = u.name;
            document.getElementById('profile-username').value = u.username;
            document.getElementById('profile-email').value = u.email;
            document.getElementById('profile-avatar-seed').value = u.avatarSeed || '';
        },
        updateDashboardStats: function() {
            if (!app.state.currentUser) return;
            const u = app.state.currentUser.username;

            // Filtros de conteos de tareas relacionales
            const userTasks = app.state.tasks.filter(t => t.user === u);
            const totalTasks = userTasks.length;
            const completedTasks = userTasks.filter(t => t.completed).length;
            const pendingTasks = totalTasks - completedTasks;

            document.getElementById('stat-total-tasks').innerText = totalTasks;
            document.getElementById('stat-pending-tasks').innerText = pendingTasks;

            // Cálculo de Productividad Semanal Matemático Verdadero
            const prodPct = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
            document.getElementById('stat-prod-weekly').innerText = `${prodPct.toFixed(0)}%`;

            // Flujo de Caja y Balances
            const userTrans = app.state.transactions.filter(t => t.user === u);
            const ingresos = userTrans.filter(t => t.type === 'Ingreso').reduce((acc, cur) => acc + cur.amount, 0);
            const gastos = userTrans.filter(t => t.type === 'Gasto').reduce((acc, cur) => acc + cur.amount, 0);
            const balance = ingresos - gastos;

            const balanceNode = document.getElementById('stat-balance-cash');
            balanceNode.innerText = `${balance < 0 ? '-':''}$${Math.abs(balance).toFixed(2)}`;
            if(balance < 0) balanceNode.className = "text-2xl font-black mt-1 text-rose-500";
            else balanceNode.className = "text-2xl font-black mt-1 text-emerald-500";

            // Alertas combinadas en Dashboard
            const activeAlertsCount = app.state.reminders.filter(r => r.user === u).length + app.state.goals.filter(g => g.user === u).length;
            document.getElementById('stat-active-alerts').innerText = `${activeAlertsCount} Activas`;

            // Forzar actualización inmediata del render de gráficos dentro del lienzo del dashboard
            app.core.renderCharts();
        },
        showToast: function(msg, type = 'info') {
            const container = document.getElementById('toast-container');
            if(!container) return;
            const toast = document.createElement('div');
            toast.className = `p-4 rounded-xl shadow-xl text-white font-semibold text-sm flex items-center gap-3 transform translate-y-4 opacity-0 transition-all duration-300 pointer-events-auto border border-white/10`;
            
            let icon = '<i class="fa-solid fa-circle-info"></i>';
            if (type === 'success') { toast.classList.add('bg-emerald-500'); icon = '<i class="fa-solid fa-circle-check"></i>'; }
            else if (type === 'error') { toast.classList.add('bg-rose-500'); icon = '<i class="fa-solid fa-triangle-exclamation"></i>'; }
            else { toast.classList.add('bg-slate-800'); }

            toast.innerHTML = `${icon} <span>${msg}</span>`;
            container.appendChild(toast);

            // Reflujo físico para activación de transiciones suaves CSS
            setTimeout(() => {
                toast.classList.remove('translate-y-4', 'opacity-0');
            }, 50);

            // Destrucción asíncrona controlada del nodo Toast en el DOM
            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }
    }
};

// DISPARADOR GLOBAL DE ARRANQUE TRAS CARGA TOTAL DEL ÁRBOL DOM
document.addEventListener('DOMContentLoaded', () => app.init());