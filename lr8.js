(() => {
    const freshOrders = () => [
        { id: '481', house: 'Домик у озера', amount: 8000, bank: 'Поступил', status: 'Ожидает подтверждения' },
        { id: '482', house: 'Лесной A-frame', amount: 11000, bank: 'Поступил', status: 'Ожидает подтверждения' },
        { id: '483', house: 'Шале в горах', amount: 17000, bank: 'Поступил', status: 'Ожидает подтверждения' },
        { id: '514', house: 'Семейный коттедж', amount: 18000, bank: 'Поступил', status: 'Оплачено' },
        { id: '528', house: 'Домик у ручья', amount: 9600, bank: 'В обработке', status: 'Ожидает подтверждения' }
    ];
    const freshThreads = () => [
        { id: '514', name: 'Клиент по заказу № 514', entries: [{ author: 'Клиент', message: 'Здравствуйте! Подскажите, как доехать до базы отдыха от станции Лесная?' }] },
        { id: '528', name: 'Клиент по заказу № 528', entries: [{ author: 'Клиент', message: 'Здравствуйте! Во сколько начинается заселение?' }] },
        { id: '483', name: 'Клиент по заказу № 483', entries: [{ author: 'Клиент', message: 'Здравствуйте! Можно ли приехать с собакой?' }] }
    ];

    const studyKey = 'lr8-ux-attempts';
    const names = [['P01', 'Участник 1'], ['P02', 'Участник 2'], ['P03', 'Участник 3'], ['P04', 'Участник 4'], ['P05', 'Участник 5'], ['P00', 'Пилот']];
    let records = [];
    try {
        records = JSON.parse(localStorage.getItem(studyKey) ?? '[]');
        if (!Array.isArray(records)) records = [];
    } catch { /* Журнал останется доступен до закрытия страницы. */ }

    let orders = freshOrders();
    let threads = freshThreads();
    let active = null;
    let selectedObserver = 'P01';

    function element(tag, text, parent) {
        const node = document.createElement(tag);
        node.textContent = text;
        parent.append(node);
        return node;
    }

    function button(parent, text, action) {
        const node = element('button', text, parent);
        node.type = 'button';
        node.addEventListener('click', action);
        return node;
    }

    function headings(view, title) {
        view.replaceChildren();
        element('h3', title, view);
    }

    function status(parent, text) {
        const node = element('p', text, parent);
        node.className = 'lr8-status';
        node.setAttribute('role', 'status');
        return node;
    }

    function showPayments(view) {
        headings(view, 'Платежи по заказам');
        element('p', 'Суммы и поступления в этом разделе используются для проверки интерфейса.', view);
        const list = element('ul', '', view);
        list.className = 'lr8-list';
        for (const order of orders) {
            const row = element('li', '', list);
            element('strong', 'Заказ № ' + order.id + ' — ' + order.house, row);
            element('p', order.amount.toLocaleString('ru-RU') + ' ₽ · ' + order.status, row);
            button(row, 'Открыть заказ № ' + order.id, () => showPayment(view, order));
        }
    }

    function showPayment(view, order) {
        headings(view, 'Платёж по заказу № ' + order.id);
        element('p', order.house + ' · ' + order.amount.toLocaleString('ru-RU') + ' ₽', view);
        element('p', 'Поступление по банковской карте — ' + order.bank.toLowerCase(), view);
        const notice = status(view, 'Статус заказа — ' + order.status);
        const confirm = button(view, 'Подтвердить оплату', () => {
            if (order.bank !== 'Поступил' || order.status !== 'Ожидает подтверждения') return;
            order.status = 'Оплачено';
            notice.textContent = 'Статус заказа — Оплачено';
            confirm.disabled = true;
        });
        confirm.disabled = order.bank !== 'Поступил' || order.status !== 'Ожидает подтверждения';
        button(view, 'К списку платежей', () => showPayments(view));
    }

    function showChats(view) {
        headings(view, 'Чат с клиентами');
        const list = element('ul', '', view);
        list.className = 'lr8-list';
        for (const thread of threads) {
            const row = element('li', '', list);
            element('p', thread.entries[0].message, row);
            button(row, thread.name, () => showChat(view, thread));
        }
    }

    function showChat(view, thread) {
        headings(view, thread.name);
        button(view, 'К списку диалогов', () => showChats(view));
        const itinerary = element('details', '', view);
        element('summary', 'Как добраться до базы', itinerary);
        element('p', 'От станции Лесная сядьте на автобус № 4, выйдите на остановке «База отдыха» и пройдите 300 м по указателю «Загородный отдых».', itinerary);
        const log = element('ul', '', view);
        log.className = 'lr8-log';
        const add = entry => element('li', entry.author + ': ' + entry.message, log);
        thread.entries.forEach(add);
        const form = element('form', '', view);
        const label = element('label', 'Ответ клиенту', form);
        const input = element('textarea', '', label);
        input.required = true;
        input.maxLength = 1000;
        const send = element('button', 'Отправить ответ', form);
        send.type = 'submit';
        const notice = status(form, '');
        form.addEventListener('submit', event => {
            event.preventDefault();
            const message = input.value.trim();
            if (!message) {
                notice.textContent = 'Введите сообщение.';
                return;
            }
            const entry = { author: 'Поддержка', message };
            thread.entries.push(entry);
            add(entry);
            input.value = '';
            notice.textContent = 'Ответ отправлен.';
        });
    }

    function showCancellations(view) {
        headings(view, 'Заявки на отмену');
        const form = element('form', '', view);
        const label = element('label', 'Номер заказа', form);
        const input = element('input', '', label);
        input.inputMode = 'numeric';
        input.required = true;
        const submit = element('button', 'Найти заказ', form);
        submit.type = 'submit';
        const results = element('div', '', view);
        form.addEventListener('submit', event => {
            event.preventDefault();
            results.replaceChildren();
            const order = orders.find(item => item.id === input.value.trim().replace(/^№\s*/, ''));
            if (!order) {
                status(results, 'Заказ не найден. Проверьте номер.');
                return;
            }
            element('h4', 'Заказ № ' + order.id + ' — ' + order.house, results);
            const notice = status(results, order.cancelReason ? 'Заявка на отмену оформлена.' : 'Заявок на отмену пока нет.');
            if (order.cancelReason) return;
            const cancelForm = element('form', '', results);
            const reasonLabel = element('label', 'Причина отмены', cancelForm);
            const reason = element('textarea', '', reasonLabel);
            reason.required = true;
            reason.maxLength = 1000;
            const save = element('button', 'Оформить заявку', cancelForm);
            save.type = 'submit';
            cancelForm.addEventListener('submit', submitEvent => {
                submitEvent.preventDefault();
                const value = reason.value.trim();
                if (!value) {
                    notice.textContent = 'Укажите причину отмены.';
                    return;
                }
                order.cancelReason = value;
                cancelForm.remove();
                notice.textContent = 'Заявка на отмену заказа № ' + order.id + ' оформлена.';
            });
        });
    }

    document.addEventListener('click', event => {
        if (active && active.seconds === null && !event.target.closest('.lr8-observer')) active.clicks++;
    }, true);

    function download() {
        const headers = ['Участник', 'Этап', 'Задание', 'Попытка', 'Время, с', 'Результат',
            'Все клики', 'Ошибки', 'Ложные клики', 'Возвраты из-за ошибок', 'Помощь', 'SEQ', 'Заметки'];
        const field = value => '"' + String(value).replaceAll('"', '""') + '"';
        const data = [headers, ...records].map(row => row.map(field).join(';')).join('\r\n');
        const url = URL.createObjectURL(new Blob(['\ufeff', data], {type:'text/csv;charset=utf-8'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'LR8_UX_attempts.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function mountObserver(workspace, view) {
        const observer = document.createElement('details');
        observer.className = 'lr8-observer';
        observer.innerHTML = `
            <summary>Журнал наблюдателя</summary>
            <form>
                <div class="lr8-fields">
                    <label>Участник<select name="person"></select></label>
                    <label>Задание<select name="task">
                        <option value="1">Подтвердить оплату</option>
                        <option value="2">Ответить в чате</option>
                        <option value="3">Оформить отмену</option>
                    </select></label>
                    <label>Попытка<select name="attempt"><option>1</option><option>2</option><option>3</option></select></label>
                </div>
                <div class="lr8-actions">
                    <button type="button" class="lr8-start">Начать замер</button>
                    <button type="button" class="lr8-stop">Остановить замер</button>
                    <button type="button" class="lr8-download">Скачать CSV ЛР № 8</button>
                </div>
                <div class="lr8-fields">
                    <label>Результат<select name="result" required>
                        <option value="">Выберите</option><option>Успех</option><option>Частично</option><option>Неуспех</option><option>Бросил</option>
                    </select></label>
                    <label>Ошибки<input name="errors" type="number" min="0" value="0" required></label>
                    <label>Ложные клики<input name="misclicks" type="number" min="0" value="0" required></label>
                    <label>Возвраты из-за ошибок<input name="backtracks" type="number" min="0" value="0" required></label>
                    <label>Помощь<select name="help"><option>Нет</option><option>Да</option></select></label>
                    <label>SEQ, 1–7<input name="seq" type="number" min="1" max="7" required></label>
                </div>
                <label>Типы ошибок и заметки<textarea name="notes"></textarea></label>
                <button type="submit">Сохранить попытку</button>
                <p class="lr8-status" role="status"></p>
            </form>`;
        workspace.append(observer);
        const form = observer.querySelector('form');
        const fields = form.elements;
        for (const [id, name] of names) {
            const option = element('option', id + ' — ' + name, fields.person);
            option.value = id;
        }
        fields.person.value = selectedObserver;
        fields.person.addEventListener('change', () => { selectedObserver = fields.person.value; });
        const notice = observer.querySelector('.lr8-status');
        notice.textContent = 'Сохранено попыток: ' + records.length;
        observer.querySelector('.lr8-start').addEventListener('click', () => {
            if (active) {
                notice.textContent = 'Сначала сохраните текущую попытку.';
                return;
            }
            const task = fields.task.value;
            const attempt = fields.attempt.value;
            if (task !== '1' && attempt !== '1') {
                notice.textContent = 'Для этого задания предусмотрена одна попытка.';
                return;
            }
            if (task === '1') orders = freshOrders();
            if (task === '2') threads = freshThreads();
            if (task === '3') orders.forEach(order => { delete order.cancelReason; });
            fields.result.value = '';
            fields.errors.value = '0';
            fields.misclicks.value = '0';
            fields.backtracks.value = '0';
            fields.help.value = 'Нет';
            fields.seq.value = '';
            fields.notes.value = '';
            headings(view, 'Выберите раздел');
            active = { person: fields.person.value, task, attempt, start: performance.now(), seconds: null, clicks: 0 };
            notice.textContent = 'Замер начался.';
            observer.open = false;
        });
        observer.querySelector('.lr8-stop').addEventListener('click', () => {
            if (!active) {
                notice.textContent = 'Сначала начните замер.';
                return;
            }
            active.seconds ??= (performance.now() - active.start) / 1000;
            notice.textContent = 'Время: ' + active.seconds.toFixed(2) + ' с. Кликов: ' + active.clicks + '.';
        });
        observer.querySelector('.lr8-download').addEventListener('click', download);
        form.addEventListener('submit', event => {
            event.preventDefault();
            if (!active || active.seconds === null) {
                notice.textContent = 'Сначала начните и остановите замер.';
                return;
            }
            if (Number(fields.misclicks.value) > active.clicks) {
                notice.textContent = 'Ложных кликов не может быть больше, чем всех кликов.';
                return;
            }
            records.push([active.person, active.person === 'P00' ? 'Пилот' : 'Основной', active.task,
                active.attempt, active.seconds.toFixed(2).replace('.', ','), fields.result.value, active.clicks,
                fields.errors.value, fields.misclicks.value, fields.backtracks.value,
                fields.help.value, fields.seq.value, fields.notes.value.trim()]);
            active = null;
            notice.textContent = 'Попытка сохранена. Всего: ' + records.length + '.';
            try {
                localStorage.setItem(studyKey, JSON.stringify(records));
            } catch {
                notice.textContent += ' Скачайте CSV до закрытия страницы.';
            }
        });
    }

    function mount(role, panel) {
        if (!panel || (role !== 'manager' && role !== 'support')) return;
        const workspace = element('div', '', panel);
        workspace.className = 'lr8-workspace';
        element('h3', role === 'manager' ? 'Заказы и платежи' : 'Обращения клиентов', workspace);
        const actions = element('div', '', workspace);
        actions.className = 'lr8-actions';
        const view = document.createElement('section');
        view.hidden = true;
        const open = display => {
            view.hidden = false;
            display(view);
        };
        if (role === 'manager') button(actions, 'Платежи по заказам', () => open(showPayments));
        else {
            button(actions, 'Чат с клиентами', () => open(showChats));
            button(actions, 'Заявки на отмену', () => open(showCancellations));
        }
        workspace.append(view);
        mountObserver(workspace, view);
    }

    window.lr8 = { mount };
})();
