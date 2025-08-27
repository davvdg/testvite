import { useState } from 'react';
import './App.css'
import Form from 'react-bootstrap/Form';
import { PlayerSVG } from './PlayerSVG';
import { Col } from 'react-bootstrap';

function App() {
  const [cubeScale, setCubeScale] = useState<number>(1);
  return (
    <>
      <Col md='auto'>
      <div>
        <Form.Label>Cube Size: {cubeScale}</Form.Label>
        <Form.Range onChange={(event:React.ChangeEvent<HTMLInputElement>)=> setCubeScale(event.target.valueAsNumber)}></Form.Range>
      </div>
      
      <PlayerSVG cubeScale={cubeScale}/>
      </Col>
    </>
  )
}

export default App
