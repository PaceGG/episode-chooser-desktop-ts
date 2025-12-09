import React, { useState, useEffect } from "react";
import "./App.css";

// Типы для TypeScript
interface Game {
  id: string;
  name: string;
  path: string;
  executable: string;
  imageUrl?: string;
}

interface LauncherConfig {
  games: Game[];
  settings: {
    theme: "dark" | "light";
    autoUpdate: boolean;
  };
}

// Расширяем Window интерфейс для electronAPI
declare global {
  interface Window {
    electronAPI: {
      launchGame: (path: string) => Promise<any>;
      readGamesConfig: () => Promise<LauncherConfig>;
      saveGamesConfig: (config: LauncherConfig) => Promise<boolean>;
      getPlatform: () => string;
    };
  }
}

function App() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    try {
      const config = await window.electronAPI.readGamesConfig();
      setGames(config.games);
    } catch (error) {
      console.error("Ошибка загрузки игр:", error);
    } finally {
      setLoading(false);
    }
  };

  const launchGame = async (game: Game) => {
    try {
      const fullPath = `${game.path}\\${game.executable}`;
      const result = await window.electronAPI.launchGame(fullPath);

      if (result.success) {
        console.log(`Игра ${game.name} запущена`);
      } else {
        alert(`Ошибка запуска: ${result.error}`);
      }
    } catch (error) {
      console.error("Ошибка:", error);
    }
  };

  const addGame = async () => {
    // Диалог выбора файла можно реализовать через IPC
    const newGame: Game = {
      id: Date.now().toString(),
      name: "Новая игра",
      path: "C:\\Games",
      executable: "game.exe",
    };

    const updatedGames = [...games, newGame];
    setGames(updatedGames);

    await window.electronAPI.saveGamesConfig({
      games: updatedGames,
      settings: { theme: "dark", autoUpdate: true },
    });
  };

  if (loading) {
    return <div className="loading">Загрузка лаунчера...</div>;
  }

  return (
    <div className="launcher">
      <header className="header">
        <h1>🎮 Игровой Лаунчер</h1>
        <button onClick={addGame} className="add-btn">
          + Добавить игру
        </button>
      </header>

      <div className="games-grid">
        {games.map((game) => (
          <div key={game.id} className="game-card">
            <div className="game-image">
              {game.imageUrl ? (
                <img src={game.imageUrl} alt={game.name} />
              ) : (
                <div className="placeholder">🎯</div>
              )}
            </div>
            <div className="game-info">
              <h3>{game.name}</h3>
              <p className="path">{game.path}</p>
              <button onClick={() => launchGame(game)} className="launch-btn">
                Запустить
              </button>
            </div>
          </div>
        ))}

        {games.length === 0 && (
          <div className="empty-state">
            <p>Игры не добавлены</p>
            <button onClick={addGame}>Добавить первую игру</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
