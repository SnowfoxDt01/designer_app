<script setup>
import { ref, onMounted } from 'vue'
import * as fabric from 'fabric'

const canvasRef = ref(null)
let canvas = null

// sidebar state
const hasSelection = ref(false)
const selectedFill = ref('#000000')
const selectedFontSize = ref(null)
const selectedText = ref('')
const selectedFontFamily = ref('Arial')
const isBold = ref(false)
const isItalic = ref(false)
const isUnderline = ref(false)
const isLinethrough = ref(false)

// init canvas + events
onMounted(() => {
  if (!canvasRef.value) return
  canvas = new fabric.Canvas(canvasRef.value, {
    width: 800,
    height: 500,
    backgroundColor: '#f3f3f3',
  })

  // selection events
  canvas.on('selection:created', updateSidebar)
  canvas.on('selection:updated', updateSidebar)
  canvas.on('selection:cleared', clearSidebar)
  canvas.on('object:modified', updateSidebar)

  // khi edit trực tiếp text → update sidebar
  canvas.on('text:changed', () => updateSidebar())
})

/* ---------- sidebar helpers ---------- */
function updateSidebar() {
  const active = canvas.getActiveObject()
  if (!active) {
    clearSidebar()
    return
  }

  hasSelection.value = true
  selectedFill.value = active.fill ?? '#000000'

  if (active.type === 'textbox') {
    selectedFontSize.value = active.fontSize
    selectedText.value = active.text
    selectedFontFamily.value = active.fontFamily || 'Arial'
    isBold.value = active.fontWeight === 'bold'
    isItalic.value = active.fontStyle === 'italic'
    isUnderline.value = !!active.underline
    isLinethrough.value = !!active.linethrough
  } else {
    selectedFontSize.value = null
    selectedText.value = ''
    selectedFontFamily.value = 'Arial'
    isBold.value = false
    isItalic.value = false
    isUnderline.value = false
    isLinethrough.value = false
  }
}

function clearSidebar() {
  hasSelection.value = false
  selectedFill.value = '#000000'
  selectedFontSize.value = null
  selectedText.value = ''
  selectedFontFamily.value = 'Arial'
  isBold.value = false
  isItalic.value = false
  isUnderline.value = false
  isLinethrough.value = false
}

// apply sidebar changes to active object
function updateObject() {
  const active = canvas.getActiveObject()
  if (!active) return

  if (selectedFill.value) active.set('fill', selectedFill.value)

  if (active.type === 'textbox') {
    if (selectedFontSize.value !== null && selectedFontSize.value !== undefined) {
      active.set('fontSize', Number(selectedFontSize.value))
    }
    if (selectedText.value !== undefined) {
      active.set('text', selectedText.value)
    }
    if (selectedFontFamily.value) {
      active.set('fontFamily', selectedFontFamily.value)
    }
    active.set('fontWeight', isBold.value ? 'bold' : 'normal')
    active.set('fontStyle', isItalic.value ? 'italic' : 'normal')
    active.set('underline', isUnderline.value)
    active.set('linethrough', isLinethrough.value)
  }

  active.setCoords()
  canvas.renderAll()
}

/* ---------- toolbar actions ---------- */
const addRect = () => {
  const rect = new fabric.Rect({
    left: 100,
    top: 100,
    width: 100,
    height: 80,
    fill: 'blue',
  })
  canvas.add(rect)
  canvas.setActiveObject(rect)
  updateSidebar()
}

const addCircle = () => {
  const circle = new fabric.Circle({
    left: 150,
    top: 150,
    radius: 50,
    fill: 'red',
  })
  canvas.add(circle)
  canvas.setActiveObject(circle)
  updateSidebar()
}

const addText = () => {
  const text = new fabric.Textbox('Hello Vue + Fabric!', {
    left: 200,
    top: 200,
    fontSize: 20,
    fill: 'black',
    fontFamily: 'Arial',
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
  alert('Canvas JSON đã log ra console')
}

const savePNG = () => {
  const dataURL = canvas.toDataURL({
    format: 'png',
    quality: 1,
  })
  const link = document.createElement('a')
  link.href = dataURL
  link.download = 'canvas.png'
  link.click()
}
</script>

<template>
  <div class="editor">
    <header class="header">🎨 Fabric Editor</header>

    <div class="main">
      <div class="canvas-container">
        <canvas ref="canvasRef"></canvas>
      </div>

      <aside class="sidebar">
        <!-- Toolbar -->
        <div class="toolbar">
          <button @click="addText">Thêm Text</button>
          <button @click="addRect">Thêm Rect</button>
          <button @click="addCircle">Thêm Circle</button>
          <input type="file" @change="uploadImage" />
          <button @click="deleteObject">Xóa</button>
          <button @click="saveJSON">Save JSON</button>
          <button @click="savePNG">Export PNG</button>
        </div>

        <div v-if="hasSelection">
          <h3>Thuộc tính Object</h3>

          <label>
            Fill:
            <input type="color" v-model="selectedFill" @input="updateObject" />
          </label>

          <div v-if="selectedFontSize !== null">
            <label>
              Font size:
              <input type="number" v-model.number="selectedFontSize" min="8" max="400" @input="updateObject" />
            </label>

            <label>
              Font family:
              <select v-model="selectedFontFamily" @change="updateObject">
                <option>Arial</option>
                <option>Times New Roman</option>
                <option>Courier New</option>
                <option>Verdana</option>
                <option>Georgia</option>
              </select>
            </label>

            <label>
              Text:
              <input type="text" v-model="selectedText" @input="updateObject" />
            </label>

            <div class="text-style">
              <label><input type="checkbox" v-model="isBold" @change="updateObject" /> Bold</label>
              <label><input type="checkbox" v-model="isItalic" @change="updateObject" /> Italic</label>
              <label><input type="checkbox" v-model="isUnderline" @change="updateObject" /> Underline</label>
              <label><input type="checkbox" v-model="isLinethrough" @change="updateObject" /> Linethrough</label>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* Giữ nguyên style của bạn, thêm style cho text-style */
.text-style {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}
</style>
