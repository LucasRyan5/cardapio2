document.addEventListener('DOMContentLoaded', () => {
  // Efeito interativo de toque nos cards do cardápio
  const menuBoxes = document.querySelectorAll('.menu-box');

  menuBoxes.forEach(box => {
    box.addEventListener('click', () => {
      box.style.transform = 'scale(0.97)';
      setTimeout(() => {
        box.style.transform = 'translateY(-3px) scale(1.01)';
      }, 150);
    });
  });

  // Sequência de músicas locais
  const toggleButton = document.getElementById('toggle-playlist');
  const status = document.getElementById('playlist-status');
  const audio = document.getElementById('playlist-audio');
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookiesButton = document.getElementById('accept-cookies');
  const declineCookiesButton = document.getElementById('decline-cookies');

  const resolveAssetPath = (relativePath) => new URL(relativePath, window.location.href).toString();

  const playlist = [
    resolveAssetPath('assets/So,%20Tell%20Me,%20Tell%20Me%20(Vocal%20Mix).mp3'),
    resolveAssetPath('assets/Garota%20Nota%20100%20(Long%20Version).mp3'),
    resolveAssetPath('assets/FUNK%20MELODY%20INTERNACIONAL%20ANOS%2080%20E%2090,%20BLACK%20MUSIC%20DAS%20ANTIGAS!.mp3')
  ];

  let currentIndex = 0;
  let isPlaying = false;

  const setCookie = (name, value, days = 7) => {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
  };

  const deleteCookie = (name) => {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  };

  const getCookie = (name) => {
    const cookies = document.cookie.split('; ').reduce((acc, item) => {
      const [key, value] = item.split('=');
      acc[key] = decodeURIComponent(value || '');
      return acc;
    }, {});
    return cookies[name] || '';
  };

  const updateStatus = () => {};

  const mostrarMensagemDigitada = () => {
    if (!status) return;

    const mensagem = 'Curta esse som';
    let index = 0;

    const digitar = () => {
      if (!status) return;
      status.textContent = mensagem.slice(0, index) + (index < mensagem.length ? '|' : '');
      index += 1;

      if (index <= mensagem.length) {
        setTimeout(digitar, 90);
      } else {
        setTimeout(() => {
          status.textContent = '';
          setTimeout(() => {
            index = 0;
            digitar();
          }, 450);
        }, 1000);
      }
    };

    digitar();
  };

  const cookiesEnabled = () => getCookie('cookie_consent') === 'accepted';

  const salvarEstado = () => {
    if (!cookiesEnabled()) return;
    setCookie('player_status', isPlaying ? 'playing' : 'paused');
    setCookie('player_index', String(currentIndex));
  };

  const restaurarEstado = () => {
    if (!cookiesEnabled()) return false;
    const statusCookie = getCookie('player_status');
    const indexCookie = getCookie('player_index');

    if (indexCookie) {
      currentIndex = Number(indexCookie);
      if (Number.isNaN(currentIndex) || currentIndex < 0 || currentIndex >= playlist.length) {
        currentIndex = 0;
      }
    }

    return statusCookie === 'playing';
  };

  const tocarProximaMusica = async () => {
    if (!audio) return;

    if (currentIndex >= playlist.length) {
      currentIndex = 0;
    }

    audio.src = playlist[currentIndex];
    audio.load();

    try {
      await audio.play();
      isPlaying = true;
      salvarEstado();
      if (toggleButton) {
        toggleButton.textContent = '';
      }
      updateStatus();
    } catch (error) {
      console.error('Não foi possível reproduzir a sequência:', error);
      updateStatus();
    }
  };

  if (toggleButton && audio) {
    toggleButton.addEventListener('click', async () => {
      try {
        if (audio.paused) {
          await tocarProximaMusica();
        } else {
          audio.pause();
          isPlaying = false;
          salvarEstado();
          toggleButton.textContent = '';
          updateStatus();
        }
      } catch (error) {
        console.error('Não foi possível controlar a sequência:', error);
        updateStatus();
      }
    });
  }

  if (audio) {
    audio.volume = 0.7;
    audio.addEventListener('play', () => {
      isPlaying = true;
      salvarEstado();
      if (toggleButton) {
        toggleButton.textContent = '';
      }
      updateStatus();
    });

    audio.addEventListener('pause', () => {
      isPlaying = false;
      salvarEstado();
      if (toggleButton) {
        toggleButton.textContent = '';
      }
      updateStatus();
    });

    audio.addEventListener('ended', () => {
      currentIndex = (currentIndex + 1) % playlist.length;
      salvarEstado();
      tocarProximaMusica();
    });
  }

  const shouldPlay = restaurarEstado();
  if (cookiesEnabled()) {
    if (shouldPlay) {
      tocarProximaMusica();
    } else {
      if (toggleButton) {
        toggleButton.textContent = '';
      }
      updateStatus();
    }
  } else {
    if (toggleButton) {
      toggleButton.textContent = '';
    }
    updateStatus();
  }

  if (cookieBanner && acceptCookiesButton && declineCookiesButton) {
    const esconderBanner = () => {
      cookieBanner.style.display = 'none';
    };

    acceptCookiesButton.addEventListener('click', () => {
      setCookie('cookie_consent', 'accepted');
      esconderBanner();
      updateStatus();
      tocarProximaMusica();
    });

    declineCookiesButton.addEventListener('click', () => {
      deleteCookie('cookie_consent');
      deleteCookie('player_status');
      deleteCookie('player_index');
      esconderBanner();
      updateStatus();
    });
  }

  mostrarMensagemDigitada();

  // Animação progressiva na barra de LOADING retro
  const barFill = document.querySelector('.bar-fill');
  let currentWidth = 35;

  setInterval(() => {
    currentWidth = (currentWidth >= 95) ? 35 : currentWidth + Math.floor(Math.random() * 15) + 5;
    if (barFill) {
      barFill.style.width = `${currentWidth}%`;
    }
  }, 1200);
});