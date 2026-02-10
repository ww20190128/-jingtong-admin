import { mount, shallowMount, config, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vuex from 'vuex'
import DateTimeRangePicker from '../../../src/components/common/DateTimeRangePicker'
import filters from '../../../src/utils/filters'

const localVue = createLocalVue()

// 添加插件和过滤器
localVue.use(ElementUI)
localVue.use(Vuex)
Object.keys(filters).forEach(key => {
  localVue.filter(key, filters[key])
})

config.stubs.transition = false

describe('DateTimeRangePicker.vue', () => {
  describe('test render', () => {
    const wrapper = mount(DateTimeRangePicker, {
      localVue,
      propsData: {
        value: []
      }
    })

    test('render DOM', () => {
      expect(wrapper.is(DateTimeRangePicker)).toBe(true)
      expect(wrapper.classes('data-time-picker')).toBe(true)
    })

    afterEach(() => {
      wrapper.destroy()
    })
  })

  describe('test prop', () => {
    const mockValue = [1650445438677, 1672296933000]
    const wrapper = shallowMount(DateTimeRangePicker, {
      localVue,
      propsData: {
        value: mockValue
      },
    })

    const { value, rangeSeparator, pickerOptions, placeholders } = wrapper.vm.$options.props

    test('value is valid', () => {
      expect(value.validator && value.validator('')).toBeTruthy()
      expect(value.validator && value.validator([123, 123])).toBeTruthy()
      expect(value.validator && value.validator(123)).toBeFalsy()
      expect(value.validator && value.validator('123')).toBeFalsy()
    })

    test('value is required', () => {
      expect(value.required).toBe(true)
    })

    test('transform value to start and end', () => {
      expect(wrapper.vm.start).toEqual([1650445438677, "17:03"])
      expect(wrapper.vm.end).toEqual([1672296933000, "14:55"])
    })

    test('rangeSeparator is type of string', () => {
      expect(rangeSeparator.type).toBe(String)
    })

    test('rangeSeparator is not required', () => {
      expect(rangeSeparator.required).toBeFalsy()
      expect(rangeSeparator.default).toBeDefined()
    })

    test('pickerOptions is type of object', () => {
      expect(pickerOptions.type).toBe(Object)
    })

    test('pickerOptions is not required', () => {
      expect(pickerOptions.required).toBeFalsy()
      expect(pickerOptions.default).toBeDefined()
    })

    test('placeholders is type of array', () => {
      expect(placeholders.type).toBe(Array)
    })

    test('placeholders is not required', () => {
      expect(placeholders.required).toBeFalsy()
      expect(placeholders.default).toBeDefined()
    })

    test('call method if start or end change', async () => {
      const mockFn = jest.fn()
      wrapper.vm.$on('change', mockFn)

      await wrapper.vm.handleStartDateChange(1650449326000)
      expect(mockFn).toBeCalled()
      expect(mockFn).toBeCalledWith([1650445426000, 1672296933000])
      expect(mockFn).toHaveBeenCalledTimes(1)

      await wrapper.vm.handleStartTimeChange('18:00')
      expect(mockFn).toHaveBeenCalledTimes(2)

      await wrapper.vm.handleStartDateChange(1650449326000)
      expect(mockFn).toHaveBeenCalledTimes(3)

      await wrapper.vm.handleEndTimeChange('18:00')
      expect(mockFn).toHaveBeenCalledTimes(4)

      await wrapper.vm.handleClear()
      expect(mockFn).toHaveBeenCalledTimes(5)
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })

  describe('test watch', () => {
    const mockValue = [1650445438677, 1672296933000]
    const wrapper = shallowMount(DateTimeRangePicker, {
      localVue,
      propsData: {
        value: mockValue
      },
    })

    test('update start and end when value change', async () => {
      await wrapper.setProps({
        value: [1650445200295, 1672296900000]
      })
      expect(wrapper.vm.start).toEqual([1650445200295, "17:00"])
      expect(wrapper.vm.end).toEqual([1672296900000, "14:55"])
    })
  })
})
