import { useState } from "react";
import Folder from "../Folder";
import PromptList from "./PromptList";
import {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder,
} from "../../store";

const PromptsFolder = () => {
  const [folders, setFolders] = useState(() => getFolders());
  const [folderName, setFolderName] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(
    () => getFolders()[0]?.name || ""
  );
  const [editingFolder, setEditingFolder] = useState(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [feedback, setFeedback] = useState("");

  const refreshFolders = (preferredFolder = selectedFolder) => {
    const updated = getFolders();
    setFolders(updated);
    if (preferredFolder && updated.some((f) => f.name === preferredFolder)) {
      setSelectedFolder(preferredFolder);
    } else if (!updated.some((f) => f.name === selectedFolder)) {
      setSelectedFolder(updated[0]?.name || "");
    }
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const created = createFolder(folderName);
    if (created) {
      refreshFolders(folderName.trim());
      setFolderName("");
      setFeedback("");
    } else {
      setFeedback("No se pudo crear. Verifica que el nombre no esté vacío o repetido.");
    }
  };

  const handleEditFolder = (folder) => {
    setEditingFolder(folder.name);
    setNewFolderName(folder.name);
    setFeedback("");
  };

  const handleUpdateFolder = (e) => {
    e.preventDefault();
    const updated = updateFolder(editingFolder, newFolderName);
    if (updated) {
      const cleanName = newFolderName.trim();
      setEditingFolder(null);
      setNewFolderName("");
      setFeedback("Carpeta actualizada correctamente.");
      refreshFolders(selectedFolder === editingFolder ? cleanName : selectedFolder);
    } else {
      setFeedback("No se pudo actualizar. Verifica que el nombre no esté vacío o repetido.");
    }
  };

  const handleDeleteFolder = (nameToDelete) => {
    if (window.confirm(`¿Seguro que deseas eliminar la carpeta "${nameToDelete}" y todos sus prompts?`)) {
      if (deleteFolder(nameToDelete)) {
        refreshFolders();
        setFeedback("Carpeta eliminada correctamente.");
        if (editingFolder === nameToDelete) {
          setEditingFolder(null);
          setNewFolderName("");
        }
      }
    }
  };

  return (
    <>
      <h2>Prompts Folder</h2>

      <form className="folder-create" onSubmit={handleCreateFolder}>
        <input
          type="text"
          name="folderName"
          value={folderName}
          placeholder="Folder name"
          aria-label="Folder name"
          onChange={(e) => setFolderName(e.target.value)}
        />
        <button type="submit" aria-label="Create folder">+</button>
      </form>

      {feedback && <p role="status">{feedback}</p>}

      {editingFolder && (
        <form className="folder-create mt-3" onSubmit={handleUpdateFolder}>
          <input
            type="text"
            value={newFolderName}
            aria-label="Nuevo nombre de carpeta"
            onChange={(e) => setNewFolderName(e.target.value)}
          />
          <button type="submit">Guardar</button>
          <button
            type="button"
            onClick={() => {
              setEditingFolder(null);
              setNewFolderName("");
            }}
          >
            Cancelar
          </button>
        </form>
      )}

      <section className="flex flex-wrap gap-4">
        {folders.map((folder) => (
          <div key={folder.name} className="flex flex-col gap-1">
            <div onClick={() => setSelectedFolder(folder.name)}>
              <Folder
                folderName={folder.name}
                amountOfPrompts={folder.prompts.length}
                lastModified={folder.updated}
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => handleEditFolder(folder)}>
                Editar carpeta
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFolder(folder.name)}
              >
                Eliminar carpeta
              </button>
            </div>
          </div>
        ))}
      </section>

      <PromptList
        folderName={selectedFolder}
        onPromptsChange={refreshFolders}
      />
    </>
  );
};

export default PromptsFolder;
