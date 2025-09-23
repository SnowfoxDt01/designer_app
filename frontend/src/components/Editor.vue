<template>
  <div class="editor">
    <!-- Header
    <header class="header">
      <h2>🎨 Editor</h2>
    </header> -->

    <div class="main">
      <!-- Canvas -->
      <div class="canvas-container">
        <canvas ref="canvasRef"></canvas>
      </div>

      <!-- Sidebar -->
      <aside class="sidebar">
        <!-- Toolbar -->
        <div class="toolbar">
          <button @click="addText">➕ Add Text</button>
          <input type="file" @change="uploadImage" />
          <button @click="deleteObject">🗑 Delete</button>
          <button @click="saveJSON">💾 Save JSON</button>
          <button @click="savePNG">📷 Export PNG</button>
        </div>

        <div v-if="hasSelection" class="text-controls">
          <label>
            Text:
            <input type="text" v-model="selectedText" @input="updateObject" />
          </label>

          <label>
            Color:
            <input type="color" v-model="selectedFill" @input="updateObject" />
          </label>

          <label v-if="selectedFontSize !== null">
            Font size:
            <input
              type="number"
              min="8"
              max="120"
              v-model.number="selectedFontSize"
              @input="updateObject"
            />
          </label>

          <label v-if="selectedFontSize !== null">
            Font family:
            <select
              v-model="selectedFontFamily"
              @change="updateObject"
              :style="{ fontFamily: selectedFontFamily }"
            >
              <option
                v-for="font in fontFamilies"
                :key="font"
                :value="font"
                :style="{ fontFamily: font }"
              >
                {{ font }}
              </option>
            </select>
          </label>

          <label>
            Bold:
            <input type="checkbox" v-model="isBold" @change="updateObject" />
          </label>

          <label>
            Italic:
            <input type="checkbox" v-model="isItalic" @change="updateObject" />
          </label>

          <label>
            Underline:
            <input type="checkbox" v-model="isUnderline" @change="updateObject" />
          </label>

          <label>
            Linethrough:
            <input type="checkbox" v-model="isLinethrough" @change="updateObject" />
          </label>

          <label v-if="selectedFontSize !== null">
            Align:
            <select v-model="textAlign" @change="updateObject">
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
              <option value="justify">Justify</option>
            </select>
          </label>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import * as fabric from "fabric"

const canvasRef = ref(null)
let canvas = null

// sidebar state
const hasSelection = ref(false)
const selectedFill = ref("#000000")
const selectedFontSize = ref(null)
const selectedText = ref("")
const selectedFontFamily = ref("Arial")
const isBold = ref(false)
const isItalic = ref(false)
const isUnderline = ref(false)
const isLinethrough = ref(false)
const textAlign = ref("left")

const fontFamilies = [
  "Arial","Times New Roman","Calibri","Cambria","Georgia","Verdana",
  "Courier New","Tahoma","Trebuchet MS","Impact","Comic Sans MS",
  "Montserrat","Roboto","Lobster","Oswald","Pacifico","Dancing Script",
  "Bebas Neue","Playfair Display","Raleway","Merriweather","Nunito",
  "Poppins","Quicksand","Rubik","Lato"
]

// init canvas
onMounted(() => {
  canvas = new fabric.Canvas(canvasRef.value, {
    width: 800,
    height: 500,
    backgroundColor: "#fff",
    preserveObjectStacking: true,
  })

  canvas.on("selection:created", updateSidebar)
  canvas.on("selection:updated", updateSidebar)
  canvas.on("selection:cleared", clearSidebar)
  canvas.on("object:modified", updateSidebar)
  canvas.on("text:changed", updateSidebar)
})

function updateSidebar() {
  const active = canvas.getActiveObject()
  if (!active) {
    clearSidebar()
    return
  }

  hasSelection.value = true
  selectedFill.value = active.fill ?? "#000000"

  if (active.type === "textbox") {
    selectedFontSize.value = active.fontSize
    selectedText.value = active.text
    selectedFontFamily.value = active.fontFamily || "Arial"
    isBold.value = active.fontWeight === "bold"
    isItalic.value = active.fontStyle === "italic"
    isUnderline.value = !!active.underline
    isLinethrough.value = !!active.linethrough
    textAlign.value = active.textAlign || "left"
  } else {
    selectedFontSize.value = null
    selectedText.value = ""
    selectedFontFamily.value = "Arial"
    isBold.value = false
    isItalic.value = false
    isUnderline.value = false
    isLinethrough.value = false
    textAlign.value = "left"
  }
}

function clearSidebar() {
  hasSelection.value = false
  selectedFill.value = "#000000"
  selectedFontSize.value = null
  selectedText.value = ""
  selectedFontFamily.value = "Arial"
  isBold.value = false
  isItalic.value = false
  isUnderline.value = false
  isLinethrough.value = false
  textAlign.value = "left"
}

function updateObject() {
  const active = canvas.getActiveObject()
  if (!active) return

  if (selectedFill.value) active.set("fill", selectedFill.value)

  if (active.type === "textbox") {
    if (selectedFontSize.value !== null) {
      active.set("fontSize", Number(selectedFontSize.value))
    }
    active.set("text", selectedText.value)
    active.set("fontFamily", selectedFontFamily.value)
    active.set("fontWeight", isBold.value ? "bold" : "normal")
    active.set("fontStyle", isItalic.value ? "italic" : "normal")
    active.set("underline", isUnderline.value)
    active.set("linethrough", isLinethrough.value)
    active.set("textAlign", textAlign.value)
  }

  active.setCoords()
  canvas.renderAll()
}

/* ---------- toolbar actions ---------- */
const addText = () => {
  const text = new fabric.Textbox("Hello Vue + Fabric!", {
    left: 200,
    top: 200,
    fontSize: 24,
    fill: "black",
    fontFamily: "Arial",
    width: 240,
    editable: true,
    objectCaching: false,
  })
  canvas.add(text)
  canvas.setActiveObject(text)
  updateSidebar()
}

const uploadImage = (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    fabric.Image.fromURL(reader.result, (img) => {
      img.scaleToWidth(200)
      canvas.add(img)
      canvas.setActiveObject(img)
      updateSidebar()
    })
  }
  reader.readAsDataURL(file)
}

const deleteObject = () => {
  const active = canvas.getActiveObject()
  if (active) {
    canvas.remove(active)
    clearSidebar()
  }
}

const saveJSON = () => {
  const json = JSON.stringify(canvas.toJSON())
  console.log(json)
  alert("Canvas JSON đã log ra console")
}

const savePNG = () => {
  const dataURL = canvas.toDataURL({
    format: "png",
    quality: 1,
  })
  const link = document.createElement("a")
  link.href = dataURL
  link.download = "canvas.png"
  link.click()
}
</script>


<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f6f7fb;
}

.header {
  padding: 18px 32px;
  background: #fff;
  color: #222;
  font-weight: 700;
  font-size: 1.5rem;
  border-bottom: 1px solid #ececec;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.03);
  letter-spacing: 1px;
}

.main {
  flex: 1;
  display: flex;
  min-height: 0;
}

.canvas-container {
  flex: 3;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f6f7fb;
  border-right: 1px solid #ececec;
}

.sidebar {
  flex: 1;
  background: #fff;
  padding: 32px 24px;
  border-left: 1px solid #ececec;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 320px;
  box-shadow: 0 0 16px 0 rgba(0,0,0,0.03);
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

button {
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  background: #f3f4f8;
  color: #222;
  font-weight: 600;
  font-size: 1rem;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.04);
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
button:hover {
  background: #e0e3eb;
  color: #1a73e8;
}

.text-controls {
  display: flex;
  flex-direction: column;
  gap: 18px;
  background: #f8fafd;
  border-radius: 12px;
  padding: 20px 16px;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.03);
}

.text-controls label {
  display: flex;
  flex-direction: column;
  font-size: 1rem;
  color: #333;
  font-weight: 500;
  gap: 6px;
}

.text-controls input[type="text"],
.text-controls input[type="number"],
.text-controls select {
  padding: 10px 12px;
  border-radius: 7px;
  border: 1px solid #e0e3eb;
  background: #fff;
  font-size: 1rem;
  font-family: inherit;
  transition: border 0.2s;
  outline: none;
  width: 100%;
  height: 50px;
  box-sizing: border-box;
}

.text-controls input[type="text"]:focus,
.text-controls input[type="number"]:focus,
.text-controls select:focus {
  border: 1.5px solid #1a73e8;
}

.text-controls input[type="color"] {
  width: 40px;
  height: 40px;
  border: none;
  background: none;
  padding: 0;
  margin-top: 4px;
  cursor: pointer;
}

.text-controls input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: #1a73e8;
  margin-top: 4px;
}

.text-controls select {
  min-width: 180px;
  font-size: 1rem;
  background: #fff;
}

.text-controls option {
  font-size: 1rem;
}

@media (max-width: 900px) {
  .main {
    flex-direction: column;
  }
  .canvas-container, .sidebar {
    flex: unset;
    min-width: 0;
    width: 100%;
    border: none;
    box-shadow: none;
  }
  .sidebar {
    padding: 18px 10px;
  }
}
</style>
