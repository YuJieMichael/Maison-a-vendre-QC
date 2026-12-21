import {captureAcquisitionSource} from './lib/acquisition-source';
import {automaticMetricsAllowed,trackEngagement} from './lib/traffic-metrics';

const form=document.querySelector('[data-commercial-tool]');
if(form&&automaticMetricsAllowed()){
  captureAcquisitionSource();
  form.addEventListener('input',()=>void trackEngagement('calculator_use'));
  form.addEventListener('submit',()=>void trackEngagement('calculator_use'));
}
