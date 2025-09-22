<template>
  <div class="editor">
    <!-- Header -->
    <header class="header">
      <h2>🎨 Text Editor</h2>
    </header>

    <div class="main">
      <!-- Canvas khu vực chính -->
      <div class="canvas-container">
        <canvas id="editor-canvas"></canvas>
      </div>

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="toolbar">
          <button @click="addText">➕ Add Text</button>
        </div>

        <div v-if="selectedText !== ''" class="text-controls">
          <label>
            Text:
            <input type="text" v-model="selectedText" @input="changeText" />
          </label>

          <label>
            Color:
            <input type="color" v-model="selectedColor" @input="changeColor" />
          </label>

          <label>
            Font size:
            <input type="number" min="8" max="120" v-model.number="selectedFontSize" @input="changeFontSize" />
          </label>

          <label>
            Font family:
            <select v-model="selectedFontFamily" @change="changeFontFamily" :style="{ fontFamily: selectedFontFamily }">
              <option v-for="font in fontFamilies" :key="font" :value="font" :style="{ fontFamily: font }">
                {{ font }}
              </option>
            </select>
          </label>

          <label>
            Bold:
            <input type="checkbox" v-model="isBold" @change="toggleBold" />
          </label>

          <label>
            Italic:
            <input type="checkbox" v-model="isItalic" @change="toggleItalic" />
          </label>

          <label>
            Underline:
            <input type="checkbox" v-model="isUnderline" @change="toggleUnderline" />
          </label>

          <label>
            Align:
            <select v-model="textAlign" @change="changeAlign">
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

const canvas = ref(null)
const selectedText = ref("")
const selectedColor = ref("#333")
const selectedFontSize = ref(24)
const selectedFontFamily = ref("Arial")
const isBold = ref(false)
const isItalic = ref(false)
const isUnderline = ref(false)
const textAlign = ref("left")

const fontFamilies = [
  "Arial", "Times New Roman", "Calibri", "Cambria", "Georgia", "Verdana",
  "Courier New", "Tahoma", "Trebuchet MS", "Impact", "Comic Sans MS",
  "Montserrat", "Roboto", "Lobster", "Oswald", "Pacifico", "Dancing Script",
  "Bebas Neue", "Playfair Display", "Raleway", "Merriweather", "Nunito",
  "Poppins", "Quicksand", "Rubik", "Lato"
]

function updateInputsFromActiveObject() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    selectedText.value = active.text
    selectedColor.value = active.fill
    selectedFontSize.value = active.fontSize
    selectedFontFamily.value = active.fontFamily || "Arial"
    isBold.value = active.fontWeight === "bold"
    isItalic.value = active.fontStyle === "italic"
    isUnderline.value = !!active.underline
    textAlign.value = active.textAlign || "left"
  }
}

function clearInputs() {
  selectedText.value = ""
  selectedColor.value = "#333"
  selectedFontSize.value = 24
  selectedFontFamily.value = "Arial"
  isBold.value = false
  isItalic.value = false
  isUnderline.value = false
  textAlign.value = "left"
}

onMounted(() => {
  canvas.value = new fabric.Canvas("editor-canvas", {
    width: 800,
    height: 500,
    backgroundColor: "#fff",
    preserveObjectStacking: true,
  })

  canvas.value.on("selection:created", updateInputsFromActiveObject)
  canvas.value.on("selection:updated", updateInputsFromActiveObject)
  canvas.value.on("selection:cleared", clearInputs)
  canvas.value.on("object:modified", updateInputsFromActiveObject)
})

function addText() {
  if (!canvas.value) return
  const text = new fabric.Textbox("New Text", {
    left: 100,
    top: 100,
    width: 200,
    fontSize: selectedFontSize.value,
    fill: selectedColor.value,
    fontFamily: selectedFontFamily.value,
    editable: true,
    hasControls: true,
    hasBorders: true,
    selectable: true,
    lockScalingFlip: true,   // cho phép lật khi scale
    lockUniScaling: false,   // scale tự do, không bị giữ tỉ lệ
    objectCaching: false
  })

  // bật control
  text.setControlsVisibility({
    mt: true, mb: true, ml: true, mr: true,
    bl: true, br: true, tl: true, tr: true
  })

  // xử lý khi scale để cập nhật width/height
  text.on("scaling", function () {
    let newWidth = text.width * text.scaleX
    let newHeight = text.height * text.scaleY

    // tối thiểu để tránh co thành 0
    if (newWidth < 20) newWidth = 20
    if (newHeight < 20) newHeight = 20

    text.set({
      width: newWidth,
      height: newHeight,
      scaleX: 1,
      scaleY: 1
    })

    canvas.value.renderAll()
  })

  canvas.value.add(text)
  canvas.value.setActiveObject(text)
  canvas.value.renderAll()
  updateInputsFromActiveObject()
}

function changeText() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("text", selectedText.value)
    canvas.value.renderAll()
  }
}

function changeColor() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fill", selectedColor.value)
    canvas.value.renderAll()
  }
}

function changeFontSize() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fontSize", selectedFontSize.value)
    canvas.value.renderAll()
  }
}

function changeFontFamily() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fontFamily", selectedFontFamily.value)
    canvas.value.renderAll()
  }
}

function toggleBold() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fontWeight", isBold.value ? "bold" : "normal")
    canvas.value.renderAll()
  }
}

function toggleItalic() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fontStyle", isItalic.value ? "italic" : "normal")
    canvas.value.renderAll()
  }
}

function toggleUnderline() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("underline", isUnderline.value)
    canvas.value.renderAll()
  }
}

function changeAlign() {
  const active = canvas.value?.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("textAlign", textAlign.value)
    canvas.value.renderAll()
  }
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
.big-input {
  width: 400px;   /* chiều rộng */
  height: 50px;   /* chiều cao */
  font-size: 20px; /* chữ to hơn */
  padding: 10px;   /* khoảng cách trong */
  border-radius: 8px; /* bo góc đẹp hơn */
}
</style>
