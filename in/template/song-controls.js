(function () {
	var themeKey = 'ilo-theme';
	var themeButton = document.getElementById('themeToggle');
	var autoScrollButton = document.getElementById('myButton');
	var scrollInterval = null;
	var endTimeout = null;
	var songDuration = parseFloat(document.body.dataset.duration) || 4;
	var autoScrollArrowSpeedMultiplier = 2;
	var svgNamespace = 'http://www.w3.org/2000/svg';
	var autoScrollLabel = document.createElementNS(svgNamespace, 'svg');
	autoScrollLabel.setAttribute('class', 'auto-scroll-label');
	autoScrollLabel.setAttribute('viewBox', '0 0 120 120');
	autoScrollLabel.setAttribute('aria-hidden', 'true');
	var labelPath = document.createElementNS(svgNamespace, 'path');
	labelPath.setAttribute('id', 'auto-scroll-label-arc');
	labelPath.setAttribute('d', 'M 92.5 27.5 A 46 46 0 0 1 92.5 92.5');
	var labelDefinitions = document.createElementNS(svgNamespace, 'defs');
	labelDefinitions.appendChild(labelPath);
	autoScrollLabel.appendChild(labelDefinitions);
	var labelText = document.createElementNS(svgNamespace, 'text');
	var labelTextPath = document.createElementNS(svgNamespace, 'textPath');
	labelTextPath.setAttribute('href', '#auto-scroll-label-arc');
	labelTextPath.setAttribute('startOffset', '50%');
	labelTextPath.setAttribute('text-anchor', 'middle');
	labelTextPath.textContent = 'AUTO SCROLL';
	labelText.appendChild(labelTextPath);
	autoScrollLabel.appendChild(labelText);
	autoScrollButton.appendChild(autoScrollLabel);

	function applyTheme(theme) {
		var isDark = theme === 'dark';
		document.body.classList.toggle('dark-mode', isDark);
		themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
		localStorage.setItem(themeKey, isDark ? 'dark' : 'light');
	}

	applyTheme(localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light');
	themeButton.addEventListener('click', function () {
		applyTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
	});

	function setAutoScrollRunning(isRunning) {
		autoScrollButton.setAttribute('aria-pressed', isRunning ? 'true' : 'false');
		autoScrollButton.setAttribute('aria-label', isRunning ? 'Stop auto-scroll' : 'Start auto-scroll');
	}

	function setArrowSpeed(scrollTimeStep) {
		// CSS moves the arrow 30px over 60% of the cycle; this sets its speed relative to page scroll.
		var cycleDuration = (30 / (0.6 * autoScrollArrowSpeedMultiplier)) * scrollTimeStep;
		autoScrollButton.style.setProperty('--auto-scroll-arrow-duration', cycleDuration + 'ms');
	}

	function stopAutoScroll() {
		if (scrollInterval) window.clearTimeout(scrollInterval);
		if (endTimeout) window.clearTimeout(endTimeout);
		scrollInterval = null;
		endTimeout = null;
		setAutoScrollRunning(false);
	}

	function toggleAutoScroll() {
		if (scrollInterval) {
			stopAutoScroll();
			return;
		}

		setAutoScrollRunning(true);
		var lyrics = document.getElementById('tab');
		var scrollDuration = songDuration * 60 * 1000;
		var scrollTimeStep = Math.max(1, scrollDuration / Math.max(lyrics.clientHeight, 1));
		setArrowSpeed(scrollTimeStep);
		function scrollStep() {
			if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
				if (!endTimeout) endTimeout = window.setTimeout(stopAutoScroll, 4000);
				return;
			}

			window.scrollBy({ top: 1, behavior: 'instant' });
			scrollTimeStep = Math.max(1, scrollDuration / Math.max(lyrics.clientHeight, 1));
			setArrowSpeed(scrollTimeStep);
			scrollInterval = window.setTimeout(scrollStep, scrollTimeStep);
		}
		scrollInterval = window.setTimeout(scrollStep, scrollTimeStep);
	}

	autoScrollButton.addEventListener('click', toggleAutoScroll);
	setAutoScrollRunning(false);
	window.addEventListener('beforeunload', stopAutoScroll);
})();
