import { extend, localize } from 'vee-validate'
import { required, min, max, oneOf } from 'vee-validate/dist/rules'
import en from 'vee-validate/dist/locale/en.json'

localize('en', en)

extend('required', {
  ...required,
  message: '{_field_} is required'
})

extend('min', {
  ...min,
  message: '{_field_} must be at least {length} characters'
})

extend('max', {
  ...max,
  message: '{_field_} must be at most {length} characters'
})

extend('oneOf', {
  ...oneOf,
  message: '{_field_} must be a valid option'
})
