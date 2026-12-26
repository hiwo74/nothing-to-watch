import { VOROFORCE_PRESET } from '../consts'
import { default as minimal } from './minimal'
import { default as mobile } from './mobile'

const presets = {
  [VOROFORCE_PRESET.mobile]: mobile,
  [VOROFORCE_PRESET.minimal]: minimal,
}

export default presets
