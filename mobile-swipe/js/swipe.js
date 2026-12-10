/**
 * Mobile Swipe for SnappyMail
 *
 * Message list: swipe a row left/right to run the configured action,
 *               swipe right outside the rows to open the folder panel,
 *               pull down at the top to refresh.
 * Message view: swipe left/right for next/previous message (configurable).
 * Only active in the mobile layout (html.rl-mobile) and only for touch/pen.
 */
(rl => {
	if (!rl) return;

	const
		SECTION = 'mobile-swipe',
		TRIGGER = 0.35,      // share of row width that triggers the action
		START = 12,          // px before we decide horizontal vs. vertical
		GESTURE_MIN = 70,    // px for panel / message view swipes
		PULL_MAX = 90,       // px the list can be pulled down
		PULL_TRIGGER = 60,   // px of pull that triggers a refresh

		// SnappyMail enums (dev/Common/EnumsUser.js)
		FOLDER_TRASH = 5,
		FOLDER_ARCHIVE = 6,
		SET_SEEN = 0,
		UNSET_SEEN = 1,

		html = document.documentElement,
		setting = (name, fallback) => {
			const v = rl.pluginSettingsGet?.(SECTION, name);
			return (v === undefined || v === null || v === '') ? fallback : v;
		},
		t = (key, fallback) => {
			const v = rl.i18n?.('MOBILESWIPE/' + key);
			return (!v || v.includes('MOBILESWIPE/')) ? fallback : v;
		},
		isMobile = () => html.classList.contains('rl-mobile'),
		isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen',
		dataFor = el => window.ko?.dataFor(el);

	const config = {
		left: setting('swipe_left', 'delete'),
		right: setting('swipe_right', 'toggle-seen'),
		msgLeft: setting('msg_swipe_left', 'next'),
		msgRight: setting('msg_swipe_right', 'prev'),
		folders: !!setting('folder_swipe', true),
		pull: !!setting('pull_refresh', true),
		fab: !!setting('compose_fab', true)
	};

	config.fab && html.classList.add('ms-fab');

	/* ---------- actions ---------- */

	const actionInfo = (action, msg) => {
		switch (action) {
			case 'delete': return { cls: 'ms-delete', icon: '🗑', label: t('DELETE', 'Löschen'), removes: true };
			case 'archive': return { cls: 'ms-archive', icon: '🗄', label: t('ARCHIVE', 'Archivieren'), removes: true };
			case 'toggle-seen': return msg?.isUnseen?.()
				? { cls: 'ms-seen', icon: '✓', label: t('SEEN', 'Gelesen') }
				: { cls: 'ms-seen', icon: '●', label: t('UNSEEN', 'Ungelesen') };
		}
		return null;
	};

	const runAction = (action, msg) => {
		const app = rl.app;
		if (!app || !msg) return;
		switch (action) {
			case 'delete':
				app.moveMessagesToFolderType(FOLDER_TRASH, msg.folder, new Set([msg.uid]));
				break;
			case 'archive':
				app.moveMessagesToFolderType(FOLDER_ARCHIVE, msg.folder, new Set([msg.uid]));
				break;
			case 'toggle-seen':
				app.messageList.setAction(msg.folder, msg.isUnseen() ? SET_SEEN : UNSET_SEEN, [msg]);
				break;
		}
	};

	/* ---------- message list ---------- */

	let drag = null,
		suppressClickUntil = 0;

	// The row needs a fully opaque background while it slides over the coloured
	// indicator. SnappyMail uses semi-transparent row colours (e.g. unseen), so
	// layer the row's own colour over the first opaque ancestor colour.
	const alphaOf = bg => {
		const m = bg.match(/rgba?\(([^)]+)\)/);
		if (!m) return bg === 'transparent' ? 0 : 1;
		const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
		return parts.length > 3 ? parseFloat(parts[3]) : 1;
	};
	const opaqueBackground = row => {
		const layers = [];
		for (let el = row; el && el !== document; el = el.parentNode) {
			const bg = getComputedStyle(el).backgroundColor, a = alphaOf(bg);
			if (a >= 1) {
				return layers.length
					? layers.map(c => 'linear-gradient(' + c + ',' + c + ')').join(',') + ',' + bg
					: bg;
			}
			a > 0 && layers.push(bg);
		}
		return layers.map(c => 'linear-gradient(' + c + ',' + c + ')').concat('#fff').join(',');
	};

	const resetRow = (d, animate) => {
		const { row, bg } = d;
		row.style.transition = animate ? 'transform .2s ease' : '';
		row.style.transform = '';
		const done = () => {
			row.classList.remove('ms-row-active');
			row.style.transition = row.style.background = '';
			bg.remove();
		};
		animate ? setTimeout(done, 220) : done();
	};

	// After a row was swiped out: fold row and coloured background together,
	// so the next message moves up cleanly instead of sliding under the colour.
	const COLLAPSE_MS = 200;
	const collapseRow = d => {
		const { row, bg } = d, h = row.offsetHeight;
		row.style.overflow = bg.style.overflow = 'hidden';
		row.style.minHeight = '0px';
		row.style.height = h + 'px';
		void row.offsetHeight;   // start the transition from the real height
		row.style.transition = 'height ' + COLLAPSE_MS + 'ms ease, padding ' + COLLAPSE_MS + 'ms ease, border-width ' + COLLAPSE_MS + 'ms ease';
		bg.style.transition = 'height ' + COLLAPSE_MS + 'ms ease';
		row.style.height = bg.style.height = '0px';
		row.style.paddingTop = row.style.paddingBottom = row.style.borderBottomWidth = '0px';
	};
	// the row is still there (dialog shown, cancelled, move failed): unfold and slide back
	const restoreRow = d => {
		const { row } = d;
		['overflow', 'minHeight', 'height', 'paddingTop', 'paddingBottom', 'borderBottomWidth'].forEach(k => row.style[k] = '');
		d.bg.isConnected || d.row.parentNode?.appendChild(d.bg);
		d.bg.style.height = row.offsetHeight + 'px';
		resetRow(d, true);
	};

	const showIndicator = (d, dir) => {
		const action = dir < 0 ? config.left : config.right,
			info = actionInfo(action, d.msg);
		d.action = info ? action : null;
		d.bg.className = 'ms-swipe-bg ' + (dir < 0 ? 'ms-left ' : 'ms-right ') + (info?.cls || '');
		d.bg.innerHTML = info ? '<span class="ms-icon">' + info.icon + '</span><span class="ms-label"></span>' : '';
		info && (d.bg.querySelector('.ms-label').textContent = info.label);
		d.info = info;
	};

	document.addEventListener('pointerdown', e => {
		if (drag || !isMobile() || !isTouch(e) || !e.isPrimary) return;
		const row = e.target.closest?.('#V-MailMessageList .messageListItem');
		if (!row) return;   // a tap on the checkbox stays a tap, a swipe starting there is fine
		const msg = dataFor(row);
		if (!msg || msg.uid === undefined) return;
		drag = { row, msg, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, mode: null, dir: 0, bg: null };
	}, true);

	document.addEventListener('pointermove', e => {
		const d = drag;
		if (!d || e.pointerId !== d.id) return;
		const dx = e.clientX - d.x0, dy = e.clientY - d.y0;

		if (!d.mode) {
			if (Math.abs(dx) < START && Math.abs(dy) < START) return;
			if (Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }   // vertical: let it scroll
			d.mode = 'swipe';
			const place = d.row.parentNode;
			d.bg = document.createElement('div');
			d.bg.style.top = d.row.offsetTop + 'px';
			d.bg.style.height = d.row.offsetHeight + 'px';
			// appended (not inserted between rows) so Knockout's foreach is not disturbed
			place.appendChild(d.bg);
			d.row.classList.add('ms-row-active');
			d.row.style.background = opaqueBackground(d.row);
			try { d.row.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
		}

		const dir = dx < 0 ? -1 : 1;
		if (dir !== d.dir) { d.dir = dir; showIndicator(d, dir); }
		// no action for this direction: only a little rubber band
		const shown = d.action ? dx : dx * 0.15;
		d.dx = dx;
		d.row.style.transform = 'translateX(' + shown + 'px)';
		d.bg.classList.toggle('ms-armed', !!d.action && Math.abs(dx) >= d.row.offsetWidth * TRIGGER);
		e.cancelable && e.preventDefault();
	}, { capture: true, passive: false });

	const endDrag = (e, cancelled) => {
		const d = drag;
		if (!d || e.pointerId !== d.id) return;
		drag = null;
		if (d.mode !== 'swipe') return;
		suppressClickUntil = Date.now() + 400;

		const armed = !cancelled && d.action && Math.abs(d.dx) >= d.row.offsetWidth * TRIGGER;
		if (!armed) { resetRow(d, true); return; }

		if (d.info?.removes) {
			// slide out, fold the gap, then run; if the row survives (e.g. a
			// dialog was shown or the move failed) it unfolds and slides back.
			d.row.style.transition = 'transform .18s ease';
			d.row.style.transform = 'translateX(' + (d.dir * d.row.offsetWidth) + 'px)';
			setTimeout(() => {
				collapseRow(d);
				setTimeout(() => {
					runAction(d.action, d.msg);
					d.bg.remove();
					setTimeout(() => d.row.isConnected && restoreRow(d), 400);
				}, COLLAPSE_MS);
			}, 180);
		} else {
			runAction(d.action, d.msg);
			resetRow(d, true);
		}
	};

	document.addEventListener('pointerup', e => endDrag(e, false), true);
	document.addEventListener('pointercancel', e => endDrag(e, true), true);

	// a swipe must not open the message (our own programmatic clicks pass)
	let ownClick = false;
	const clickOwn = el => {
		if (!el) return;
		ownClick = true;
		try { el.click(); } finally { ownClick = false; }
	};
	document.addEventListener('click', e => {
		if (!ownClick && Date.now() < suppressClickUntil && e.target.closest?.('#V-MailMessageList')) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	}, true);

	/* ---------- helpers for touch gestures ---------- */

	const
		panelOpen = () => !html.classList.contains('rl-left-panel-disabled'),
		toggleLeft = () => clickOwn(document.querySelector('#V-MailMessageList .toggleLeft')),
		visible = el => !!el && el.getClientRects().length > 0,   // also true for position:fixed
		zoomed = () => (window.visualViewport?.scale || 1) > 1.01,
		// true when the touch starts in something that scrolls sideways (wide mail, table)
		inHorizontalScroller = (el, stop) => {
			for (; el && el.nodeType === 1 && el !== stop; el = el.parentNode) {
				if (el.scrollWidth > el.clientWidth + 2) {
					const ox = getComputedStyle(el).overflowX;
					if (ox === 'auto' || ox === 'scroll') return true;
				}
			}
			return false;
		};

	/* ---------- message view: left/right = next/previous ---------- */

	const MSG_BUTTONS = { next: '.buttonDown', prev: '.buttonUp', back: '.buttonClose' };
	let mv = null;

	const msgBody = () => document.querySelector('#V-MailMessageView .messageView');

	const slideBody = (body, x, ms, opacity) => {
		body.style.transition = ms ? 'transform ' + ms + 'ms ease, opacity ' + ms + 'ms ease' : '';
		body.style.transform = x ? 'translateX(' + x + 'px)' : '';
		body.style.opacity = opacity === undefined ? '' : opacity;
	};

	document.addEventListener('touchstart', e => {
		mv = null;
		if (!isMobile() || e.touches.length !== 1 || zoomed()) return;
		const view = e.target.closest?.('#V-MailMessageView');
		if (!view || e.target.closest('input, textarea, select, [contenteditable="true"], .top-toolbar')) return;
		if (inHorizontalScroller(e.target, view)) return;
		const p = e.touches[0];
		mv = { x0: p.clientX, y0: p.clientY, dx: 0, mode: null, body: msgBody() };
	}, { passive: true });

	document.addEventListener('touchmove', e => {
		const m = mv;
		if (!m || !m.body) return;
		const p = e.touches[0], dx = p.clientX - m.x0, dy = p.clientY - m.y0;
		if (!m.mode) {
			if (Math.abs(dx) < START && Math.abs(dy) < START) return;
			if (Math.abs(dx) < Math.abs(dy) * 1.5) { mv = null; return; }   // scrolling
			m.mode = 'swipe';
		}
		const action = dx < 0 ? config.msgLeft : config.msgRight;
		m.dx = dx;
		slideBody(m.body, (action && action !== 'none') ? dx * 0.6 : dx * 0.1, 0, Math.max(0.4, 1 - Math.abs(dx) / 600));
	}, { passive: true });

	const endMessageSwipe = cancelled => {
		const m = mv;
		mv = null;
		if (!m || m.mode !== 'swipe' || !m.body) return;
		const body = m.body,
			dir = m.dx < 0 ? -1 : 1,
			action = dir < 0 ? config.msgLeft : config.msgRight,
			button = document.querySelector('#V-MailMessageView ' + (MSG_BUTTONS[action] || '.none'));
		const enough = Math.abs(m.dx) >= Math.min(GESTURE_MIN * 1.4, innerWidth * 0.25);
		if (cancelled || !enough || !visible(button) || getSelection()?.toString()) {
			slideBody(body, 0, 200);
			setTimeout(() => slideBody(body, 0, 0), 220);
			return;
		}
		const w = innerWidth;
		slideBody(body, dir * w, 160, 0);
		setTimeout(() => {
			clickOwn(button);
			if (action === 'back') {
				slideBody(body, 0, 0);
				return;
			}
			// the next/previous message is rendered into the same view: slide it in
			slideBody(body, -dir * w * 0.5, 0, 0);
			requestAnimationFrame(() => requestAnimationFrame(() => {
				slideBody(body, 0, 200, 1);
				setTimeout(() => slideBody(body, 0, 0), 220);
			}));
		}, 170);
	};

	document.addEventListener('touchend', () => endMessageSwipe(false), { passive: true });
	document.addEventListener('touchcancel', () => endMessageSwipe(true), { passive: true });

	/* ---------- folder panel: swipe right on the list (outside rows) ---------- */

	let fp = null;

	document.addEventListener('touchstart', e => {
		fp = null;
		if (!config.folders || !isMobile() || e.touches.length !== 1) return;
		const t = e.target;
		let zone = null;
		if (panelOpen() && t.closest?.('#rl-left')) zone = 'panel';
		else if (!panelOpen() && t.closest?.('#V-MailMessageList') && !t.closest('.messageListItem, input:focus, textarea:focus, .dropdown-menu')) zone = 'list';
		if (!zone) return;
		const p = e.touches[0];
		fp = { zone, x0: p.clientX, y0: p.clientY };
	}, { passive: true });

	document.addEventListener('touchend', e => {
		const f = fp;
		fp = null;
		if (!f || e.changedTouches.length !== 1) return;
		const p = e.changedTouches[0], dx = p.clientX - f.x0, dy = Math.abs(p.clientY - f.y0);
		if (Math.abs(dx) < GESTURE_MIN || Math.abs(dx) < dy * 2) return;
		if ((f.zone === 'list' && dx > 0 && !panelOpen()) || (f.zone === 'panel' && dx < 0 && panelOpen())) {
			toggleLeft();   // first: the click guard below would swallow our own click
			suppressClickUntil = Date.now() + 400;
		}
	}, { passive: true });

	document.addEventListener('touchcancel', () => fp = null, { passive: true });

	// open panel: a tap next to it closes it (instead of opening a message)
	document.addEventListener('click', e => {
		if (ownClick || !config.folders || !isMobile() || !panelOpen()) return;
		const t = e.target;
		if (!t.closest || t.closest('#rl-left, .toggleLeft, dialog, .dropdown-menu')) return;
		if (!document.querySelector('#rl-left') || !visible(document.querySelector('#rl-left'))) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		toggleLeft();
	}, true);

	config.folders && html.classList.add('ms-folders');

	/* ---------- pull to refresh ---------- */
	// The list follows the finger; a thin line under the toolbar grows with the
	// pull and is full width once releasing will refresh. While loading the line
	// becomes a running progress bar.

	let pr = null, bar = null;

	const scroller = () => document.querySelector('#V-MailMessageList .b-content');

	const removeBar = () => {
		const el = bar;
		bar = null;
		if (!el) return;
		el.style.transition = 'opacity .2s ease';
		el.style.opacity = '0';
		setTimeout(() => el.remove(), 220);
	};

	const springBack = sc => {
		sc.style.transition = 'transform .2s ease';
		sc.style.transform = '';
		setTimeout(() => sc.style.transition = '', 220);
	};

	document.addEventListener('touchstart', e => {
		pr = null;
		if (!config.pull || !isMobile() || e.touches.length !== 1 || panelOpen() && visible(document.querySelector('#rl-left'))) return;
		const sc = scroller();
		if (!sc || !sc.contains(e.target) || sc.scrollTop > 0 || bar || html.classList.contains('list-loading')) return;
		const p = e.touches[0];
		pr = { sc, x0: p.clientX, y0: p.clientY, active: false, pull: 0 };
	}, { passive: true });

	document.addEventListener('touchmove', e => {
		const r = pr;
		if (!r) return;
		const p = e.touches[0], dx = p.clientX - r.x0, dy = p.clientY - r.y0;
		if (!r.active) {
			if (dy < START && Math.abs(dx) < START) return;
			if (dy < START || dy < Math.abs(dx) * 1.5 || r.sc.scrollTop > 0) { pr = null; return; }
			r.active = true;
			drag = null;   // not a row swipe
			const rect = r.sc.getBoundingClientRect();
			bar = document.createElement('div');
			bar.className = 'ms-pullbar';
			bar.style.top = rect.top + 'px';
			bar.style.left = rect.left + 'px';
			bar.style.width = rect.width + 'px';
			document.body.appendChild(bar);
		}
		r.pull = Math.min(PULL_MAX, (dy - START) * 0.5);
		r.sc.style.transition = '';
		r.sc.style.transform = 'translateY(' + r.pull + 'px)';
		bar.style.setProperty('--ms-p', Math.min(1, r.pull / PULL_TRIGGER));
		bar.classList.toggle('ms-armed', r.pull >= PULL_TRIGGER);
		e.cancelable && e.preventDefault();
	}, { passive: false });

	const endPull = cancelled => {
		const r = pr;
		pr = null;
		if (!r || !r.active) return;
		springBack(r.sc);
		if (!bar) return;
		if (cancelled || r.pull < PULL_TRIGGER) { removeBar(); return; }
		bar.classList.add('ms-loading');
		const reload = document.querySelector('#V-MailMessageList .btn-toolbar [data-bind*="click: reload"]')
			|| document.querySelector('#V-MailMessageList .btn-toolbar .icon-spinner')?.closest('.btn');
		reload ? clickOwn(reload) : rl.app?.messageList?.reload?.(false, true);
		suppressClickUntil = Date.now() + 400;   // after our own click
		const started = Date.now();
		const wait = () => {
			const busy = html.classList.contains('list-loading');
			if ((busy || Date.now() - started < 700) && Date.now() - started < 10000) setTimeout(wait, 150);
			else removeBar();
		};
		setTimeout(wait, 150);
	};

	document.addEventListener('touchend', () => endPull(false), { passive: true });
	document.addEventListener('touchcancel', () => endPull(true), { passive: true });

	config.pull && html.classList.add('ms-pull-refresh');

})(window.rl);
