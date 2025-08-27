import { useState } from 'react';
import './App.css'
import { Player } from './Player'
import Form from 'react-bootstrap/Form';
import { PlayerSVG } from './PlayerSVG';

function App() {
  const [cubeScale, setCubeScale] = useState<number>(1);
  return (
    <>
      <div>
        <Form.Label>Cube Size: {cubeScale}</Form.Label>
        <Form.Range onChange={(event:React.ChangeEvent<HTMLInputElement>)=> setCubeScale(event.target.valueAsNumber)}></Form.Range>
      </div>
      
      <PlayerSVG cubeScale={cubeScale}/>
    </>
  )
}

export default App
