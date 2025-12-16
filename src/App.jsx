import "./app.css"
import { useState } from 'react'
import { createWorker } from 'tesseract.js' // This is what allows us to convert image to text

function App() {

  const [text, setText] = useState("")

  async function handleFile(e) {
    const file = e.target.files[0]

    if (!file) return // if there is no file input then return nothing

    const image = new Image()
    image.src = URL.createObjectURL(file)
    image.onload = async () => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      canvas.width = image.width
      canvas.height = image.height
      ctx.drawImage(image, 0, 0)

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < imageData.data.length; i += 4) {
        const avg = (imageData.data[i] + imageData.data[i+1] + imageData.data[i+2]) / 3
        imageData.data[i] = imageData.data[i+1] = imageData.data[i+2] = avg
      }
      ctx.putImageData(imageData, 0, 0)

      const worker = await createWorker("eng")

      const { data: { text } } = await worker.recognize(canvas)
      setText(text)
      await worker.terminate()
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    alert("Copied to Clipboard")
  }

  return (
    <>
      <header>
        <h1>Image to Text</h1>
      </header>

      <main>
        <label id='input-container'>
          <input 
            type="file"
            accept='image/*'
            onChange={ handleFile }
          />
          Upload a File
        </label>

        <div id="output-container">
          <p>{ text }</p>
        </div>

        {text !== "" && (
          <button onClick={ handleCopy }>Copy Text</button>
        )}
      </main>
    </>
  )
}

export default App