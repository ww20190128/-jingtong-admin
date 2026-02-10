import { mount, shallowMount, config, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vuex from 'vuex'
import LazyLoadSelect from '../../../src/components/common/LazyLoadSelect'
import filters from '../../../src/utils/filters'

const localVue = createLocalVue()

// 添加插件和过滤器
localVue.use(ElementUI)
localVue.use(Vuex)
Object.keys(filters).forEach(key => {
  localVue.filter(key, filters[key])
})

config.stubs.transition = false

describe('LazyLoadSelect.vue', () => {
  describe('test render', () => {
    const wrapper = mount(LazyLoadSelect, {
      localVue,
      propsData: {
        value: ''
      }
    })

    test('render DOM', () => {
      expect(wrapper.is(LazyLoadSelect)).toBe(true)
    })

    afterEach(() => {
      wrapper.destroy()
    })
  })

  describe('test prop', () => {
    const wrapper = shallowMount(LazyLoadSelect, {
      localVue,
      propsData: {
        value: ''
      },
    })

    const { value, clearable, disabled, filterable, multiple, remote, remoteMethod, reserveKeyword, placeholder, options, props } = wrapper.vm.$options.props

    test('value is required', () => {
      expect(value.required).toBe(true)
    })

    test('clearable is type of boolean', () => {
      expect(clearable.type).toBe(Boolean)
    })

    test('clearable is not required', () => {
      expect(clearable.required).toBeFalsy()
      expect(clearable.default).toBeDefined()
    })

    test('disabled is type of boolean', () => {
      expect(disabled.type).toBe(Boolean)
    })

    test('disabled is not required', () => {
      expect(disabled.required).toBeFalsy()
      expect(disabled.default).toBeDefined()
    })

    test('filterable is type of boolean', () => {
      expect(filterable.type).toBe(Boolean)
    })

    test('filterable is not required', () => {
      expect(filterable.required).toBeFalsy()
      expect(filterable.default).toBeDefined()
    })

    test('multiple is type of boolean', () => {
      expect(multiple.type).toBe(Boolean)
    })

    test('multiple is not required', () => {
      expect(multiple.required).toBeFalsy()
      expect(multiple.default).toBeDefined()
    })

    test('remote is type of boolean', () => {
      expect(remote.type).toBe(Boolean)
    })

    test('remote is not required', () => {
      expect(remote.required).toBeFalsy()
      expect(remote.default).toBeDefined()
    })

    test('remoteMethod is type of function', () => {
      expect(remoteMethod.type).toBe(Function)
    })

    test('remoteMethod is not required', () => {
      expect(remoteMethod.required).toBeFalsy()
    })

    test('reserveKeyword is type of boolean', () => {
      expect(reserveKeyword.type).toBe(Boolean)
    })

    test('reserveKeyword is not required', () => {
      expect(reserveKeyword.required).toBeFalsy()
      expect(reserveKeyword.default).toBeDefined()
    })

    test('placeholder is type of string', () => {
      expect(placeholder.type).toBe(String)
    })

    test('placeholder is not required', () => {
      expect(placeholder.required).toBeFalsy()
      expect(placeholder.default).toBeDefined()
    })

    test('options is type of array', () => {
      expect(options.type).toBe(Array)
    })

    test('options is not required', () => {
      expect(options.required).toBeFalsy()
      expect(options.default).toBeDefined()
    })

    test('props is type of object', () => {
      expect(props.type).toBe(Object)
    })

    test('props is not required', () => {
      expect(props.required).toBeFalsy()
      expect(props.default).toBeDefined()
    })

    test('call method if value change', async () => {
      const mockFn = jest.fn()
      wrapper.vm.$on('change', mockFn)

      await wrapper.vm.handleValueChange([1, 2])
      expect(mockFn).toBeCalled()
      expect(mockFn).toBeCalledWith([1, 2])
      expect(mockFn).toHaveBeenCalledTimes(1)
    })

    test('call method if select focus', async () => {
      const mockFn = jest.fn()
      wrapper.vm.$on('focus', mockFn)

      await wrapper.vm.handleFocus({})
      expect(mockFn).toBeCalled()
      expect(mockFn).toBeCalledWith({})
      expect(mockFn).toHaveBeenCalledTimes(1)
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })

  describe('test watch', () => {
    const wrapper = shallowMount(LazyLoadSelect, {
      localVue,
      propsData: {
        value: '12',
        multiple: false,
      },
    })

    test('update selectedIds when value change', async () => {
      expect(wrapper.vm.selectedIds).toEqual('12')

      await wrapper.setProps({
        value: [1, 2],
        multiple: true,
      })
      expect(wrapper.vm.selectedIds).toEqual([1, 2])
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })
})
